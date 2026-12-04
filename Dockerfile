
# Stage 1: Build the React application
FROM node:22 AS build

WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Install the Linux native binding required by Rolldown
RUN npm install --no-save --package-lock=false @rolldown/binding-linux-x64-gnu@1.2.19

# Copy project files
COPY . .

# Build the production application
RUN npm run build


# Stage 2: Serve using Nginx
FROM nginx:alpine

# Copy the production build
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose web server port
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
