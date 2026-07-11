module.exports = {
  apps: [
    {
      name: "blog",
      cwd: "/www/wwwroot/blog",
      script: "npm",
      args: "run start",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        PORT: 3003
      }
    }
  ]
}
