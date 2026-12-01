"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

// ============================================================================
// HARDCODED ADMIN CREDENTIALS
// Email: admin@learnix.com  |  Password: learnix2024
// ============================================================================

const ADMIN_CREDENTIALS = {
    email: 'admin@learnix.com',
    password: 'learnix2024',
    name: 'Admin',
    university: 'KTU',
    role: 'super_admin',
};

interface AdminUser {
    name: string;
    email: string;
    university: string;
    role: string;
}

interface AdminContextType {
    admin: AdminUser | null;
    isAdminAuthenticated: boolean;
    adminLogin: (email: string, password: string) => boolean;
    adminLogout: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider = ({ children }: { children: ReactNode }) => {
    const [admin, setAdmin] = useState<AdminUser | null>(null);
    const router = useRouter();

    useEffect(() => {
        const storedAdmin = localStorage.getItem('admin_user');
        if (storedAdmin) {
            try {
                setAdmin(JSON.parse(storedAdmin));
            } catch {
                localStorage.removeItem('admin_user');
            }
        }
    }, []);

    const adminLogin = (email: string, password: string): boolean => {
        if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
            const adminData: AdminUser = {
                name: ADMIN_CREDENTIALS.name,
                email: ADMIN_CREDENTIALS.email,
                university: ADMIN_CREDENTIALS.university,
                role: ADMIN_CREDENTIALS.role,
            };
            setAdmin(adminData);
            localStorage.setItem('admin_user', JSON.stringify(adminData));
            return true;
        }
        return false;
    };

    const adminLogout = () => {
        setAdmin(null);
        localStorage.removeItem('admin_user');
        router.push('/admin/login');
    };

    return (
        <AdminContext.Provider value={{
            admin,
            isAdminAuthenticated: !!admin,
            adminLogin,
            adminLogout,
        }}>
            {children}
        </AdminContext.Provider>
    );
};

export const useAdmin = () => {
    const context = useContext(AdminContext);
    if (context === undefined) {
        throw new Error('useAdmin must be used within an AdminProvider');
    }
    return context;
};
