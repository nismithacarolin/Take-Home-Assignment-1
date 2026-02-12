export const posterMap = {};

export const getPosterUrl = (path, size = 'w500') => {
    return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
};
