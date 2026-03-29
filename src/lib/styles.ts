export const colors = {
    bg: '#f8faf9',
    white: '#ffffff',
    text: '#1a1a1a',
    textSecondary: '#4b5563',
    textMuted: '#9ca3af',
    border: '#e2e8f0',
    borderLight: '#f1f5f9',
    primary: '#7c3aed',
    primaryHover: '#6d28d9',
    primaryText: '#ffffff',
    primaryLight: '#f5f3ff',
    primaryBorder: '#ddd6fe',
    secondary: '#059669',
    secondaryLight: '#ecfdf5',
    secondaryBorder: '#a7f3d0',
    danger: '#dc2626',
    dangerBg: '#fef2f2',
    dangerBorder: '#fecaca',
    success: '#059669',
    successBg: '#ecfdf5',
    successBorder: '#a7f3d0',
    warning: '#d97706',
    warningBg: '#fffbeb',
    warningBorder: '#fde68a',
    accent: '#f5f3ff',
    accentText: '#6d28d9',
}

export const s = {
    page: {
        padding: '28px 36px',
        maxWidth: '1100px',
    } as React.CSSProperties,

    pageTitle: {
        fontSize: '24px',
        fontWeight: 700,
        color: colors.text,
        marginBottom: '6px',
    } as React.CSSProperties,

    pageSubtitle: {
        fontSize: '14px',
        color: colors.textSecondary,
        marginBottom: '28px',
    } as React.CSSProperties,

    card: {
        backgroundColor: colors.white,
        border: `1px solid ${colors.border}`,
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px',
    } as React.CSSProperties,

    cardTitle: {
        fontSize: '16px',
        fontWeight: 600,
        color: colors.text,
        marginBottom: '16px',
    } as React.CSSProperties,

    statCard: {
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '12px',
        padding: '20px',
    } as React.CSSProperties,

    statCardBlue: {
        background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)',
        border: '1px solid #ddd6fe',
        borderRadius: '12px',
        padding: '20px',
    } as React.CSSProperties,

    statCardGreen: {
        background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
        border: '1px solid #a7f3d0',
        borderRadius: '12px',
        padding: '20px',
    } as React.CSSProperties,

    statCardPurple: {
        background: 'linear-gradient(135deg, #faf5ff, #f3e8ff)',
        border: '1px solid #e9d5ff',
        borderRadius: '12px',
        padding: '20px',
    } as React.CSSProperties,

    statCardAmber: {
        background: 'linear-gradient(135deg, #fffbeb, #fef3c7)',
        border: '1px solid #fde68a',
        borderRadius: '12px',
        padding: '20px',
    } as React.CSSProperties,

    statLabel: {
        fontSize: '12px',
        fontWeight: 500,
        color: colors.textMuted,
        textTransform: 'uppercase' as const,
        letterSpacing: '0.5px',
        marginBottom: '6px',
    } as React.CSSProperties,

    statValue: {
        fontSize: '32px',
        fontWeight: 700,
        color: colors.text,
    } as React.CSSProperties,

    btn: {
        padding: '9px 18px',
        fontSize: '14px',
        fontWeight: 500,
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        backgroundColor: '#7c3aed',
        color: '#ffffff',
        transition: 'opacity 0.15s',
    } as React.CSSProperties,

    btnOutline: {
        padding: '9px 18px',
        fontSize: '14px',
        fontWeight: 500,
        border: `1px solid ${colors.border}`,
        borderRadius: '8px',
        cursor: 'pointer',
        backgroundColor: colors.white,
        color: colors.text,
        transition: 'all 0.15s',
    } as React.CSSProperties,

    btnDanger: {
        padding: '9px 18px',
        fontSize: '14px',
        fontWeight: 500,
        border: `1px solid ${colors.dangerBorder}`,
        borderRadius: '8px',
        cursor: 'pointer',
        backgroundColor: colors.white,
        color: colors.danger,
    } as React.CSSProperties,

    btnSmall: {
        padding: '6px 12px',
        fontSize: '13px',
        fontWeight: 500,
        border: `1px solid ${colors.border}`,
        borderRadius: '6px',
        cursor: 'pointer',
        backgroundColor: colors.white,
        color: colors.text,
    } as React.CSSProperties,

    input: {
        padding: '9px 14px',
        fontSize: '14px',
        border: `1px solid ${colors.border}`,
        borderRadius: '8px',
        outline: 'none',
        backgroundColor: colors.white,
        color: colors.text,
        width: '100%',
    } as React.CSSProperties,

    select: {
        padding: '9px 14px',
        fontSize: '14px',
        border: `1px solid ${colors.border}`,
        borderRadius: '8px',
        outline: 'none',
        backgroundColor: colors.white,
        color: colors.text,
    } as React.CSSProperties,

    label: {
        display: 'block',
        fontSize: '14px',
        fontWeight: 500,
        color: colors.text,
        marginBottom: '6px',
    } as React.CSSProperties,

    textarea: {
        padding: '9px 14px',
        fontSize: '14px',
        border: `1px solid ${colors.border}`,
        borderRadius: '8px',
        outline: 'none',
        backgroundColor: colors.white,
        color: colors.text,
        width: '100%',
        resize: 'vertical' as const,
        fontFamily: 'inherit',
    } as React.CSSProperties,

    badge: (color: 'purple' | 'green' | 'red' | 'yellow' | 'gray') => {
        const map = {
            purple: { bg: '#f5f3ff', color: '#5b21b6', border: '#ddd6fe' },
            green: { bg: '#ecfdf5', color: '#065f46', border: '#a7f3d0' },
            red: { bg: '#fef2f2', color: '#991b1b', border: '#fecaca' },
            yellow: { bg: '#fffbeb', color: '#92400e', border: '#fde68a' },
            gray: { bg: '#f3f4f6', color: '#374151', border: '#e5e7eb' },
        }
        const c = map[color]
        return {
            display: 'inline-block',
            padding: '3px 10px',
            fontSize: '12px',
            fontWeight: 500,
            borderRadius: '6px',
            backgroundColor: c.bg,
            color: c.color,
            border: `1px solid ${c.border}`,
        } as React.CSSProperties
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse' as const,
        fontSize: '14px',
    } as React.CSSProperties,

    th: {
        textAlign: 'left' as const,
        padding: '12px 16px',
        fontWeight: 500,
        color: colors.textMuted,
        fontSize: '12px',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.5px',
        borderBottom: `1px solid ${colors.border}`,
    } as React.CSSProperties,

    td: {
        padding: '14px 16px',
        color: colors.textSecondary,
        borderBottom: `1px solid ${colors.borderLight}`,
    } as React.CSSProperties,

    tdBold: {
        padding: '14px 16px',
        color: colors.text,
        fontWeight: 500,
        borderBottom: `1px solid ${colors.borderLight}`,
    } as React.CSSProperties,

    link: {
        color: colors.primary,
        textDecoration: 'none',
        cursor: 'pointer',
        fontSize: '13px',
    } as React.CSSProperties,

    emptyState: {
        backgroundColor: colors.white,
        border: `1px solid ${colors.border}`,
        borderRadius: '12px',
        padding: '60px 40px',
        textAlign: 'center' as const,
    } as React.CSSProperties,

    emptyTitle: {
        fontSize: '18px',
        fontWeight: 600,
        color: colors.text,
        marginBottom: '8px',
    } as React.CSSProperties,

    emptyText: {
        fontSize: '14px',
        color: colors.textSecondary,
    } as React.CSSProperties,

    grid: (cols: number, gap = '16px') => ({
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gap,
    }) as React.CSSProperties,

    flex: (gap = '12px') => ({
        display: 'flex',
        gap,
        alignItems: 'center',
        flexWrap: 'wrap' as const,
    }) as React.CSSProperties,

    backBtn: {
        fontSize: '13px',
        color: colors.textSecondary,
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: 0,
        marginBottom: '20px',
    } as React.CSSProperties,
}