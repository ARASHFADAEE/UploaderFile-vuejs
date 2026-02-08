import express from 'express'
import cors from 'cors'
import multer from 'multer'
import path from 'path'
import fs from 'fs-extra'
import { v4 as uuidv4 } from 'uuid'
import bodyParser from 'body-parser'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = 3001

// Middleware
app.use(cors())
app.use(bodyParser.json())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Paths
const DATA_DIR = path.join(__dirname, 'data')
const UPLOADS_DIR = path.join(__dirname, 'uploads')
const DB_FILE = path.join(DATA_DIR, 'db.json')

// Ensure directories exist
fs.ensureDirSync(DATA_DIR)
fs.ensureDirSync(UPLOADS_DIR)
if (!fs.existsSync(DB_FILE)) {
  fs.writeJsonSync(DB_FILE, { users: [], files: [] })
}

// Helper to read/write DB
const getDb = () => fs.readJsonSync(DB_FILE)
const saveDb = (data: any) => fs.writeJsonSync(DB_FILE, data, { spaces: 2 })

// Multer Config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    // Fix for filename encoding issues
    const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8')
    cb(null, uniqueSuffix + path.extname(originalName))
  }
})
const upload = multer({ storage })

// --- Auth Routes ---

app.post('/api/auth/register', (req, res) => {
  const { email, password } = req.body
  const db = getDb()
  
  if (db.users.find((u: any) => u.email === email)) {
    return res.status(400).json({ message: 'این ایمیل قبلاً ثبت شده است' })
  }

  const user = {
    id: uuidv4(),
    email,
    password, // In a real app, hash this!
    created_at: new Date().toISOString()
  }

  db.users.push(user)
  saveDb(db)

  // Return session-like object
  res.json({
    user: { id: user.id, email: user.email },
    session: { access_token: 'dummy-token-' + user.id }
  })
})

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body
  const db = getDb()
  
  const user = db.users.find((u: any) => u.email === email && u.password === password)
  
  if (!user) {
    return res.status(401).json({ message: 'ایمیل یا رمز عبور اشتباه است' })
  }

  res.json({
    user: { id: user.id, email: user.email },
    session: { access_token: 'dummy-token-' + user.id }
  })
})

// --- File Routes ---

// Get User Files
app.get('/api/files', (req, res) => {
  const userId = req.headers['x-user-id']
  if (!userId) return res.status(401).json({ message: 'Unauthorized' })

  const db = getDb()
  const userFiles = db.files
    .filter((f: any) => f.user_id === userId)
    .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  res.json(userFiles)
})

// Get Single File (Public Download Info)
app.get('/api/files/:id', (req, res) => {
  const db = getDb()
  const file = db.files.find((f: any) => f.id === req.params.id)
  
  if (!file) return res.status(404).json({ message: 'File not found' })
  
  res.json(file)
})

// Upload File
app.post('/api/files/upload', upload.single('file'), (req, res) => {
  const userId = req.headers['x-user-id']
  if (!userId) return res.status(401).json({ message: 'Unauthorized' })
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' })

  const db = getDb()
  // Fix encoding for original name
  const originalName = Buffer.from(req.file.originalname, 'latin1').toString('utf8')
  
  const fileRecord = {
    id: uuidv4(),
    user_id: userId,
    filename: req.file.filename,
    original_name: originalName,
    size: req.file.size,
    mime_type: req.file.mimetype,
    storage_path: req.file.path,
    download_url: `http://localhost:${PORT}/uploads/${req.file.filename}`,
    created_at: new Date().toISOString()
  }

  db.files.unshift(fileRecord)
  saveDb(db)

  res.json(fileRecord)
})

// Upload from URL
app.post('/api/files/upload-url', async (req, res) => {
  const userId = req.headers['x-user-id']
  const { url, filename } = req.body
  
  if (!userId) return res.status(401).json({ message: 'Unauthorized' })
  if (!url) return res.status(400).json({ message: 'URL is required' })

  try {
    const fetch = (await import('node-fetch')).default
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Failed to fetch: ${response.statusText}`)
    
    const buffer = await response.arrayBuffer()
    const bufferData = Buffer.from(buffer)
    
    // Determine filename
    let finalFilename = filename || url.split('/').pop() || 'downloaded-file'
    if (finalFilename.includes('?')) finalFilename = finalFilename.split('?')[0]
    
    const ext = path.extname(finalFilename) || '.bin'
    const savedFilename = `${Date.now()}-${Math.round(Math.random() * 1E9)}${ext}`
    const savePath = path.join(UPLOADS_DIR, savedFilename)
    
    fs.writeFileSync(savePath, bufferData)
    
    const db = getDb()
    const fileRecord = {
      id: uuidv4(),
      user_id: userId,
      filename: savedFilename,
      original_name: finalFilename,
      size: bufferData.length,
      mime_type: response.headers.get('content-type') || 'application/octet-stream',
      storage_path: savePath,
      download_url: `http://localhost:${PORT}/uploads/${savedFilename}`,
      created_at: new Date().toISOString()
    }

    db.files.unshift(fileRecord)
    saveDb(db)

    res.json(fileRecord)

  } catch (err: any) {
    console.error(err)
    res.status(500).json({ message: 'Failed to upload from URL: ' + err.message })
  }
})

// Delete File
app.delete('/api/files/:id', (req, res) => {
  const userId = req.headers['x-user-id']
  const fileId = req.params.id
  
  if (!userId) return res.status(401).json({ message: 'Unauthorized' })

  const db = getDb()
  const fileIndex = db.files.findIndex((f: any) => f.id === fileId && f.user_id === userId)
  
  if (fileIndex === -1) {
    return res.status(404).json({ message: 'File not found or unauthorized' })
  }

  const file = db.files[fileIndex]
  
  // Delete physical file
  if (fs.existsSync(file.storage_path)) {
    fs.unlinkSync(file.storage_path)
  }

  // Remove from DB
  db.files.splice(fileIndex, 1)
  saveDb(db)

  res.json({ message: 'File deleted successfully' })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
