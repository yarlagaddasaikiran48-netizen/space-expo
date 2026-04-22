export const formatDate = (date?: string | number, format?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleString();
};

export const formatDistance = (distance?: number): string =>
    distance ? Math.round(distance).toLocaleString('en-US') : '';
