import * as net from 'net';

/**
 * Finds an available port by testing if it's already in use
 * @param preferredPort - The port to try first
 * @param maxRetries - Maximum number of ports to try
 * @returns Promise with the first available port
 */
export async function findAvailablePort(
  preferredPort: number = 3000,
  maxRetries: number = 10,
): Promise<number> {
  for (let i = 0; i < maxRetries; i++) {
    const portToTest = preferredPort + i;

    if (await isPortAvailable(portToTest)) {
      return portToTest;
    }
  }

  throw new Error(
    `Could not find available port starting from ${preferredPort}. Tried ${maxRetries} ports.`,
  );
}

/**
 * Checks if a specific port is available
 * @param port - Port number to check
 * @returns Promise<boolean> true if port is available
 */
export function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        resolve(false);
      } else {
        resolve(false);
      }
    });

    server.once('listening', () => {
      server.close();
      resolve(true);
    });

    server.listen(port, '0.0.0.0');
  });
}
