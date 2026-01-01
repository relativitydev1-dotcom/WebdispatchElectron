// Internet Explorer 11 requires polyfills and partially supported by this project.
import './i18n';
import './styles/app-base.css';
import './styles/app-components.css';
import './styles/app-utilities.css';
import './styles/index.css';
import 'typeface-muli';
import App from './app/App';
import ReactDOM from 'react-dom';
import * as serviceWorker from './serviceWorker';
import reportWebVitals from './reportWebVitals';
import { motion } from 'framer-motion';
import Typography from '@mui/material/Typography';
import { ErrorBoundary } from 'react-error-boundary';


function Error500Page({ error, resetErrorBoundary }) {
	return (
		<div className="flex flex-col flex-1 items-center justify-center p-16" style={{ backgroundColor: "aliceblue" }}>
			<div className="max-w-512 text-center">
				<motion.div animation="transition.expandIn" delay={100}>
					<Typography variant="h1" color="inherit" className="font-medium mb-16">
						500
					</Typography>
				</motion.div>

				<motion.div delay={500}>
					<Typography variant="h4" color="textSecondary" className="mb-16">
						Well, you broke the internet!
					</Typography>
				</motion.div>

				<motion.div delay={600}>
					<Typography variant="h6" color="textSecondary" className="mb-48">
						Just kidding, looks like we have an internal issue, please try again in couple minutes
						<button onClick={resetErrorBoundary}>Try again</button>
					</Typography>
				</motion.div>
			</div>
		</div>
	);
}


ReactDOM.render(
	<ErrorBoundary FallbackComponent={Error500Page} onReset={() => window.location.reload()} >
		<App />
	</ErrorBoundary>, document.getElementById('root'));

reportWebVitals();

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: http://bit.ly/CRA-PWA
serviceWorker.unregister();

