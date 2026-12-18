Aura Fragrance World — Complete Frontend Package (Veloura Burgundy & Blush Ivory Theme)
======================================================================================

How to install into your Next.js project:
1. Extract this ZIP file.
2. Copy the folders inside `frontend/` (`app`, `components`, `context`, `lib`) and paste them into:
   C:\Users\MRCS\Desktop\aura-fragnance-world-main\frontend\
   (Choose "Replace the files in the destination" when Windows asks).
3. Run:
   cd C:\Users\MRCS\Desktop\aura-fragnance-world-main\frontend
   npm run dev
4. Open http://localhost:3000

Admin Login Credentials (works even when FastAPI backend is offline):
- Email: admin@aurafragrance.com
- Password: AuraAdmin@2026

Git Commit Reminder:
Because root .gitignore ignores `lib/`, run:
  git add .
  git add -f frontend/lib/products.ts frontend/lib/api.ts
  git commit -m "Complete Veloura burgundy frontend redesign per Final SRS"
  git push origin Frontend-developer
