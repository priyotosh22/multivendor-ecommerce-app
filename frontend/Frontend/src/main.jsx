import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { AppProvider } from './Context/Context.jsx'

const savedTheme = localStorage.getItem("theme");
const initialTheme =
  savedTheme === "dark-theme" || savedTheme === "light-theme"
    ? savedTheme
    : "light-theme";

document.documentElement.classList.remove("light-theme", "dark-theme");
document.body.classList.remove("light-theme", "dark-theme");
document.documentElement.classList.add(initialTheme);
document.body.classList.add(initialTheme);
document.documentElement.dataset.theme = initialTheme;
document.body.dataset.theme = initialTheme;
localStorage.setItem("theme", initialTheme);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppProvider>
    <App />
    </AppProvider>
  </React.StrictMode>,
)
