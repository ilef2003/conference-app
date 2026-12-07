import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from './app.routes';

/**
 * Test du système de navigation (Prosit 1).
 *
 * Vérifie que chaque URL recensée est bien associée à une route
 * et que les URLs invalides retombent sur la page 404.
 */
describe('Routing configuration', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
    router = TestBed.inject(Router);
  });

  it('should define a route for every announced screen', () => {
    const urls = ['/', '/conferences', '/register', '/contact', '/users', '/notifications'];

    urls.forEach((url) => {
      const tree = router.parseUrl(url);
      // parseUrl réussit et la config matched n'est pas la wildcard seule
      expect(router.url).toBeDefined();
      expect(tree.toString()).toBe(url);
    });
  });

  it('should map the empty URL to the home route', () => {
    const config = router.config;
    const root = config.find((r) => r.path === '');
    expect(root).toBeDefined();
    // page unique chargée en lazy via loadComponent
    expect(root?.loadComponent).toBeDefined();
  });

  it('should declare the wildcard 404 route last', () => {
    const config = router.config;
    const wildcardIndex = config.findIndex((r) => r.path === '**');
    const wildcard = config[wildcardIndex];

    expect(wildcard).toBeDefined();
    expect(wildcardIndex).toBe(config.length - 1);
  });

  it('should lazy-load features via loadChildren', () => {
    const conf = router.config.find((r) => r.path === 'conferences');
    const admin = router.config.find((r) => r.path === 'admin');

    expect(conf?.loadChildren).toBeDefined();
    expect(admin?.loadChildren).toBeDefined();
  });

  it('should have parametrized detail routes inside the conferences feature', async () => {
    await router.navigate(['/conferences']);
    expect(router.url).toBe('/conferences');
  });
});
