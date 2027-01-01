import data from '../data/lessons.json';
import { buildCourse } from './lib/course.js';
import { renderHome } from './views/home.js';
import './styles.css';

document.querySelector('#app').append(renderHome(buildCourse(data)));
