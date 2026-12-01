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
    best_accuracy?: number | null;
}

export interface LearnSummary {
    active_lesson: {
        id: number;
        title: string;
    } | null;
    daily: {
        completed: number;
        goal: number;
    };
    level: {
        level: number;
        current_xp: number;
        target_xp: number;
    };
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

export interface BadgeItem {
    code: string;
    name: string;
    description: string | null;
    earned: boolean;
    earned_at: string | null;
}

export interface DailyHistoryItem {
    date: string;
    activity: number;
    lessons_passed: number;
    reviews_completed: number;
    xp: number;
    goal_reached: boolean;
}

export interface UnitProgressItem {
    id: number;
    title: string;
    position: number;
    translation_level: 'full' | 'partial' | 'minimal';
    passed: number;
    total: number;
    lesson_statuses: LessonStatusValue[];
}

export interface DashboardProps {
    progress: {
        passed: number;
        total: number;
        per_unit: UnitProgressItem[];
        next_lesson: { id: number; title: string } | null;
        average_accuracy: number | null;
    };
    xp: {
        total: number;
        level: number;
        level_progress: number;
    };
    streak: {
        effective: number;
        longest: number;
        goal_reached_today: boolean;
        daily_goal: number;
    };
    terms: {
        per_box: Record<string, number>;
        mastered: number;
        total: number;
        due: number;
    };
    badges: {
        count: number;
        total: number;
        latest: BadgeItem[];
        all: BadgeItem[];
    };
    history: DailyHistoryItem[];
}

export interface ProfileEditProps {
    profile: {
        name: string;
        email: string;
        joined_at: string | null;
        daily_goal: number;
    };
    stats: {
        level: number;
        xp: number;
        level_progress: number;
        streak: number;
        longest_streak: number;
        lessons_passed: number;
        lessons_total: number;
        terms_in_dictionary: number;
    };
    badges: BadgeItem[];
}

export interface ReviewCard {
    user_term_id: number;
    term: string;
    meaning: string;
    definition: string;
    example: string | null;
    box: number;
}

export interface ReviewAnswerFeedback {
    user_term_id: number;
    remembered: boolean;
    previous_box: number;
    box: number;
    mastered: boolean;
    next_review_at: string;
}

export interface ReviewSummary {
    total_terms: number;
    correct_count: number;
    accuracy: number;
    xp: number;
    level_up: number | null;
    new_badges: { code: string; name: string }[];
    remaining_due: number;
}

export interface ReviewPageProps {
    due_count: number;
    next_review: string | null;
    summary: {
        per_box: Record<string, number>;
        active_per_box: Record<string, number>;
        mastered: number;
        total: number;
    };
    max_per_session: number;
}
