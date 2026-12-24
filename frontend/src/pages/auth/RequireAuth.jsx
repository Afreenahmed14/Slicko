import React from 'react';
import { Navigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import './RequireAuth.css';

export default function RequireAuth({children}){const {user}=useStore();return user?children:<Navigate to="/login" replace/>}
