// Cấu hình PM2 để chạy app như một dịch vụ nền, tự khởi động lại khi lỗi / khi bật máy.
// Dùng: pm2 start ecosystem.config.js  (xem hướng dẫn đầy đủ trong DEPLOY.md)
module.exports = {
  apps: [
    {
      name: 'benhvien',
      // Gọi trực tiếp binary của Next, ép chạy bằng Node (bắt buộc trên Windows vì file 'next'
      // không có đuôi .js — thiếu 'interpreter: node' PM2 sẽ crash-loop).
      script: 'node_modules/next/dist/bin/next',
      interpreter: 'node',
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
