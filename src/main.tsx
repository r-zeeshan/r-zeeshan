import '@fontsource/young-serif/latin.css';
import '@fontsource-variable/schibsted-grotesk/wght.css';
import './index.css';
import { ViteReactSSG } from 'vite-react-ssg';
import { routes } from './routes';

export const createRoot = ViteReactSSG({ routes });
