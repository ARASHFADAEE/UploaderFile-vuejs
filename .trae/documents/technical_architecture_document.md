## 1. طراحی معماری

```mermaid
graph TD
  A[مرورگر کاربر] --> B[Vue.js Frontend Application]
  B --> C[Pinia Store]
  B --> D[Tailwind CSS]
  C --> E[Supabase SDK]
  E --> F[Supabase Auth]
  E --> G[Supabase Database]
  E --> H[Supabase Storage]

  subgraph "لایه فرانت‌اند"
    B
    C
    D
  end

  subgraph "سرویس‌های ابری (Supabase)"
    F
    G
    H
  end
```

## 2. توضیح فناوری‌ها

- **فرانت‌اند**: Vue.js@3 + Tailwind CSS@3 + Vite
- **ابزار راه‌اندازی**: vite-init (پیش‌فرض برای پروژه Vue)
- **مدیریت وضعیت**: Pinia@2
- **پشتیبانی RTL**: vite-plugin-rtlcss
- **فونت فارسی**: @fontsource/vazirmatn
- **بک‌اند**: Supabase (برای احراز هویت، دیتابیس و ذخیره‌سازی فایل)

## 3. تعریف مسیرها

| مسیر | هدف |
|-------|---------|
| / | صفحه اصلی با فرم آپلود |
| /login | صفحه ورود کاربران |
| /register | صفحه ثبت‌نام کاربران |
| /dashboard | داشبورد مدیریت فایل‌ها |
| /download/:id | صفحه دانلود فایل |
| /profile | پروفایل کاربر |

## 4. تعریف APIها

### 4.1 APIهای اصلی

**احراز هویت کاربر**
```
POST /api/auth/register
```

درخواست:
| نام پارامتر | نوع | اجباری | توضیحات |
|-----------|-------------|-------------|-------------|
| email | string | بله | ایمیل کاربر |
| password | string | بله | رمز عبور |

پاسخ:
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  },
  "session": {
    "access_token": "jwt_token",
    "refresh_token": "refresh_token"
  }
}
```

**آپلود فایل**
```
POST /api/files/upload
```

درخواست (FormData):
| نام پارامتر | نوع | اجباری | توضیحات |
|-----------|-------------|-------------|-------------|
| file | File | بله | فایل برای آپلود |
| filename | string | اختیاری | نام دلخواه فایل |

پاسخ:
```json
{
  "id": "file_uuid",
  "filename": "example.pdf",
  "size": 1024000,
  "download_url": "https://storage.supabase.co/file_uuid",
  "created_at": "2024-01-01T00:00:00Z"
}
```

**آپلود از لینک**
```
POST /api/files/upload-from-url
```

درخواست:
| نام پارامتر | نوع | اجباری | توضیحات |
|-----------|-------------|-------------|-------------|
| url | string | بله | لینک فایل اینترنتی |
| filename | string | اختیاری | نام دلخواه برای فایل |

## 5. مدل داده‌ها

### 5.1 تعریف مدل داده‌ها

```mermaid
erDiagram
  USER ||--o{ FILE : uploads
  
  USER {
    uuid id PK
    string email UK
    string password_hash
    timestamp created_at
    timestamp last_login
  }
  
  FILE {
    uuid id PK
    uuid user_id FK
    string filename
    string original_name
    integer size
    string mime_type
    string storage_path
    string download_url
    integer download_count
    timestamp created_at
    timestamp expires_at
  }
```

### 5.2 دستورات SQL

**جدول کاربران (users)**
```sql
-- ایجاد جدول
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE
);

-- ایندکس برای عملکرد بهتر
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
```

**جدول فایل‌ها (files)**
```sql
-- ایجاد جدول
CREATE TABLE files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    size INTEGER NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    storage_path TEXT NOT NULL,
    download_url TEXT NOT NULL,
    download_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '7 days'
);

-- ایندکس‌ها
CREATE INDEX idx_files_user_id ON files(user_id);
CREATE INDEX idx_files_created_at ON files(created_at DESC);
CREATE INDEX idx_files_expires_at ON files(expires_at);
```

### 5.3 سیاست‌های دسترسی Supabase

**سیاست‌های جدول فایل‌ها**
```sql
-- دسترسی خواندن برای کاربران تایید شده
CREATE POLICY "Users can view their own files" ON files
    FOR SELECT USING (auth.uid() = user_id);

-- دسترسی اینجاد برای کاربران تایید شده
CREATE POLICY "Users can upload files" ON files
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- دسترسی حذف برای مالک فایل
CREATE POLICY "Users can delete their files" ON files
    FOR DELETE USING (auth.uid() = user_id);

-- دسترسی به فایل‌های عمومی (بدون نیاز به ورود)
CREATE POLICY "Anyone can download public files" ON files
    FOR SELECT USING (expires_at > NOW());
```

## 6. ساختار پروژه

```
src/
├── assets/
│   ├── fonts/
│   ├── images/
│   └── styles/
├── components/
│   ├── auth/
│   │   ├── LoginForm.vue
│   │   └── RegisterForm.vue
│   ├── upload/
│   │   ├── FileUploader.vue
│   │   ├── UrlUploader.vue
│   │   └── UploadProgress.vue
│   ├── file/
│   │   ├── FileList.vue
│   │   ├── FileCard.vue
│   │   └── DownloadLink.vue
│   └── layout/
│       ├── AppHeader.vue
│       └── AppFooter.vue
├── stores/
│   ├── auth.js
│   ├── files.js
│   └── upload.js
├── router/
│   └── index.js
├── services/
│   ├── supabase.js
│   └── api.js
├── utils/
│   ├── formatters.js
│   └── validators.js
└── views/
    ├── HomeView.vue
    ├── LoginView.vue
    ├── RegisterView.vue
    ├── DashboardView.vue
    └── DownloadView.vue
```

## 7. مدیریت وضعیت (Pinia Stores)

**auth store**
```javascript
export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    isAuthenticated: false,
    loading: false
  }),
  
  actions: {
    async login(email, password) {
      // login logic
    },
    
    async register(email, password) {
      // register logic
    },
    
    async logout() {
      // logout logic
    }
  }
})
```

**files store**
```javascript
export const useFilesStore = defineStore('files', {
  state: () => ({
    files: [],
    loading: false,
    currentFile: null
  }),
  
  actions: {
    async uploadFile(file) {
      // upload logic
    },
    
    async uploadFromUrl(url, filename) {
      // upload from url logic
    },
    
    async fetchUserFiles() {
      // fetch files logic
    },
    
    async deleteFile(fileId) {
      // delete logic
    }
  }
})
```

## 8. کامپوننت‌های کلیدی

**FileUploader.vue**
- قابلیت کشیدن و رها کردن فایل
- انتخاب فایل از سیستم
- نمایش نوار پیشرفت آپلود
- نمایش نتیجه با لینک دانلود

**UrlUploader.vue**
- ورودی لینک اینترنتی
- اعتبارسنجی لینک
- دانلود در پس‌زمینه و آپلود به Supabase

**FileList.vue**
- جدول فایل‌های کاربر
- قابلیت جستجو و فیلتر
- دکمه‌های اکشن (کپی لینک، حذف)
- نمایش اندازه و تاریخ آپلود