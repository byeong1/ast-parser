import path from 'path';
import Application from './src/core/application';

const targetPath = process.argv[2] || 'temp';

new Application().run(path.resolve(process.cwd(), targetPath));
/* issues test */
