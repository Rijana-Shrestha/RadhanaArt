import React, { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

/**
 * AdminHomeGuard - Allows everyone to access home page
 * Admins can now view the store alongside regular users
 */
const AdminHomeGuard = ({ children }) => {
  const { loading, user } = useContext(AuthContext)
  
  if (loading) {
    return <div className='flex items-center justify-center h-screen'>Loading...</div>
  }
  if(!user.roles && !user.roles.includes('admin')) {
    return <div className='flex items-center justify-center h-screen'>Unauthorized</div>
  }
  
  // Allow everyone to view the home page, including admins
  return children
}

export default AdminHomeGuard
