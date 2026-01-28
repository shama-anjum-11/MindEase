export const theme = {
  colors: {
    // Greens
    primary: '#4A7C59',      // Calming green
    secondary: '#8AB098',    // Softer green
    background: '#F5F7F5',   // Off-white/light greyish green
    surface: '#FFFFFF',
    
    // Neutrals
    text: '#2D312F',         // Dark charcoal for text
    textSecondary: '#6B706D',
    border: '#E0E0E0',
    
    // Feedback
    success: '#81C784',
    error: '#E57373',
    
    // Mood Colors
    mood: {
      verySad: '#90A4AE',
      sad: '#B0BEC5',
      neutral: '#CFD8DC',
      good: '#AED581',
      happy: '#81C784',
    }
  },
  typography: {
    header: {
      fontSize: 24,
      fontWeight: '600',
      color: '#2D312F',
    },
    subHeader: {
      fontSize: 18,
      fontWeight: '500',
      color: '#2D312F',
    },
    body: {
      fontSize: 16,
      color: '#2D312F',
    },
    caption: {
      fontSize: 14,
      color: '#6B706D',
    }
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 20,
    round: 9999,
  }
};
