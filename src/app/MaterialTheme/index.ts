import { createTheme, ThemeOptions } from '@mui/material/styles';
import shadow from './shadow';
import typography from './typography';
const colors = {
	primary: '#174B25',
	primaryDark: '#1C4430',
	text: '#171717',
	textSecondary: '#747B80',
	white: '#FFFFFF',
	accent: '#F2B53A',
	page: '#F7F5EF',
};

// page: '#F8F8F3',
// background: '#F2EBDD', 1C4430
//  DDE1E8 kulrang
// const colors = {
// 	primary: '#174B25',
// 	primaryDark: '#1C4430',
// 	text: '#171717',
// 	textSecondary: '#747B80',
// 	white: '#FFFFFF',
// 	accent: '#D68B55',
// 	page: '#FFFFFF',

// E
// };



const getRgbChannels = (color: string): string => {
	const hex = color.replace('#', '');
	const normalized = hex.length === 3
		? hex.split('').map((channel) => channel + channel).join('')
		: hex;
	return [0, 2, 4]
		.map((offset) => parseInt(normalized.slice(offset, offset + 2), 16))
		.join(', ');
};

const mixWithWhite = (color: string, amount: number): string => {
	const channels = getRgbChannels(color).split(',').map(Number);
	const mixed = channels.map((channel) =>
		Math.round(channel + (255 - channel) * amount)
	);
	return `#${mixed.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
};

/**
 * LIGHT THEME (DEFAULT)
 */
const light: ThemeOptions = {
	palette: {
		mode: 'light',
		background: {
			default: colors.page,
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
			styleOverrides: (theme) => ({
				':root': {
					'--color-primary-green': theme.palette.primary.main,
					'--color-dark-green': theme.palette.primary.dark,
					'--color-primary-rgb': getRgbChannels(theme.palette.primary.main),
					'--color-dark-green-rgb': getRgbChannels(theme.palette.primary.dark),
					'--color-accent': theme.palette.secondary.main,
					'--color-accent-rgb': getRgbChannels(theme.palette.secondary.main),
					'--color-accent-dark': theme.palette.secondary.dark,
					'--color-accent-soft': mixWithWhite(theme.palette.secondary.main, 0.88),
					'--color-main-text': theme.palette.text.primary,
					'--color-secondary-text': theme.palette.text.secondary,
					'--color-secondary-rgb': getRgbChannels(theme.palette.text.secondary),
					'--color-page-background': theme.palette.background.default,
					'--color-white': theme.palette.background.paper,
					'--color-white-rgb': getRgbChannels(theme.palette.background.paper),
				},
				html: { height: '100%' },
				body: { background: theme.palette.background.default, height: '100%', minHeight: '100%' },
			}),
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
