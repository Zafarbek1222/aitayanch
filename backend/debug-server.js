try {
  console.log('Starting server debug...');
  
  // Test basic imports
  console.log('Testing config import...');
  const config = await import('./src/config/index.js');
  console.log('Config imported successfully');
  
  console.log('Testing logger import...');
  const logger = await import('./src/config/logger.js');
  console.log('Logger imported successfully');
  
  console.log('Testing models import...');
  const models = await import('./src/models/index.js');
  console.log('Models imported successfully');
  
  console.log('Testing app import...');
  const app = await import('./src/app.js');
  console.log('App imported successfully');
  
} catch (error) {
  console.error('Error during startup:', error);
  console.error('Stack trace:', error.stack);
}
