import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ResponsiveLayout from './components/ResponsiveLayout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={
          <ResponsiveLayout>
            <Dashboard />
          </ResponsiveLayout>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
