import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    flash?: {
        success?: string;
        error?: string;
        info?: string;
    };
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    xp: number;
    level: number;
    current_streak: number;
    longest_streak: number;
    daily_goal: number;
    review_due?: number;
    [key: string]: unknown;
}

export type LessonStatusValue = 'locked' | 'unlocked' | 'passed';

export interface LearnLesson {
    id: number;
    title: string;
    position: number;
    status: LessonStatusValue;
}

export interface LearnUnit {
    id: number;
    title: string;
    description?: string | null;
    position: number;
    translation_level?: 'full' | 'partial' | 'minimal';
    passed_count: number;
    lesson_count: number;
    lessons: LearnLesson[];
}

