// Cấu hình PM2 để chạy app như một dịch vụ nền, tự khởi động lại khi lỗi / khi bật máy.
// Dùng: pm2 start ecosystem.config.js  (xem hướng dẫn đầy đủ trong DEPLOY.md)
module.exports = {
  apps: [
    {
      name: 'benhvien',
      // Gọi trực tiếp binary của Next (ổn định hơn 'npm run start' trên Windows)
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 8888',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: '8888',
      },
    },
  ],
}
