import { createTheme, ThemeOptions } from '@mui/material/styles';
import shadow from './shadow';
import typography from './typography';

const colors = {
	primary: '#38843B',
	primaryDark: '#277D32',
	text: '#171717',
	textSecondary: '#747B80',
	white: '#FFFFFF',
	accent: '#F28C38',
};

/**
 * LIGHT THEME (DEFAULT)
 */
const light: ThemeOptions = {
	palette: {
		mode: 'light',
		background: {
			default: colors.white,
			paper: colors.white,
		},
		primary: {
			contrastText: colors.white,
			dark: colors.primaryDark,
			main: colors.primary,
		},
		secondary: {
			contrastText: colors.text,
			main: colors.accent,
		},
		text: {
			primary: colors.text,
			secondary: colors.textSecondary,
		},
	},
	components: {
		MuiButton: {
			styleOverrides: {
				root: {
					fontFamily: 'inherit',
					fontSize: '15px',
					fontWeight: 600,
					textTransform: 'none',
				},
			},
		},
		MuiContainer: {
			styleOverrides: {
				root: {
					height: '100%',
				},
			},
		},
		MuiCssBaseline: {
			styleOverrides: {
				html: { height: '100%' },
				body: { background: colors.white, height: '100%', minHeight: '100%' },
			},
		},
	},
	shadows: shadow,
	typography,
};

// A custom theme for this app
let theme = createTheme(light);
theme = createTheme(theme, {
	components: {
		MuiContainer: {
			styleOverrides: {
				maxWidthLg: {
					[theme.breakpoints.up('lg')]: {
						maxWidth: '1300px',
					},
				},
			},
		},
	},
});

export default theme;
