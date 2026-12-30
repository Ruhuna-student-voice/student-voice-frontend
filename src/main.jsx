// Import React library
import React from 'react';
// Import the tool that draws React inside the browser page
import ReactDOM from 'react-dom/client';
// Import the router so we can have many pages
import { BrowserRouter } from 'react-router-dom';
// Import our main App component
import App from './App';
// Import global CSS styles
import './index.css';

// Find the <div id="root"> in index.html and start React inside it
ReactDOM.createRoot(document.getElementById('root')).render(
  // Wrap the app with the router so page links work
  <BrowserRouter>
    {/* Show the main App */}
    <App />
  </BrowserRouter>
);