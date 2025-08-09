# Use official nginx image
FROM nginx:alpine

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy static site files from build context (parent directory)
COPY index.html /usr/share/nginx/html/index.html
COPY main.js /usr/share/nginx/html/main.js
COPY style.css /usr/share/nginx/html/style.css
COPY prompts.md /usr/share/nginx/html/prompts.md

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
