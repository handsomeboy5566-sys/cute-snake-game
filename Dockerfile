# 使用轻量级的 Nginx 镜像作为基础
FROM nginx:alpine

# 将当前目录下的所有文件复制到 Nginx 默认的静态文件目录
COPY . /usr/share/nginx/html

# 暴露 80 端口
EXPOSE 80

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]