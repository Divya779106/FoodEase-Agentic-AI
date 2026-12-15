import React from 'react'; import ReactDOM from 'react-dom/client';
import {CssBaseline,ThemeProvider,createTheme} from '@mui/material';
import App from './App'; import './styles.css';
const theme=createTheme({palette:{primary:{main:'#f26b2c'},background:{default:'#fffaf6',paper:'#fff'},success:{main:'#249b63'}},typography:{fontFamily:'DM Sans,sans-serif',button:{textTransform:'none',fontWeight:700}},shape:{borderRadius:14}});
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><ThemeProvider theme={theme}><CssBaseline/><App/></ThemeProvider></React.StrictMode>);
