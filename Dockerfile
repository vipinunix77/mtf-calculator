# Use a small, official Node.js 22 image
FROM node:22-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy project configuration and application files
COPY package.json server.js index.html ./

# Listen on all interfaces inside the container so port forwarding works
ENV HOST=0.0.0.0
ENV PORT=8080
ENV NODE_ENV=production

# Document the port the app listens on
EXPOSE 8080

# Run as the non-root 'node' user for better container security
USER node

# Start the web server
CMD ["npm", "start"]
