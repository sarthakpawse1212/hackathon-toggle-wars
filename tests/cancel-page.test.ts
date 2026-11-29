import { describe, expect, it } from 'vitest';
import { renderCancelPage } from '../src/cancel-page.js';

describe('cancellation page', () => {
  it('renders the control copy without pause or discount offers', () => {
    const html = renderCancelPage('control', 'demo_control');
    expect(html).toContain('Are you sure you want to cancel?');
    expect(html).toContain('Your subscription will remain active until the end of your billing period.');
    expect(html).toContain('data-action="cancel">Cancel subscription');
    expect(html).toContain('data-action="keep">Keep my subscription');
    expect(html).not.toContain('data-action="accept_pause"');
    expect(html).not.toContain('data-action="accept_discount"');
  });

  it('renders the pause offer and its existing accept_pause action beside cancellation', () => {
    const html = renderCancelPage('pause', 'demo_pause');
    expect(html).toContain('Would a short break help?');
    expect(html).toContain('Take a break without losing your subscription or account preferences.');
    expect(html).toContain('Pause your subscription for one month');
    expect(html).toContain('data-action="accept_pause">Pause for one month');
    expect(html).toContain('data-action="cancel">Cancel subscription');
    expect(html).toContain('This demonstration does not change your subscription.');
  });

  it('renders the discount offer and its existing accept_discount action beside cancellation', () => {
    const html = renderCancelPage('discount', 'demo_discount');
    expect(html).toContain("Before you go, here's an offer");
    expect(html).toContain("We'd love to keep you with us.");
    expect(html).toContain('Get 30% off for the next 3 months');
    expect(html).toContain('data-action="accept_discount">Accept 30% discount');
    expect(html).toContain('data-action="cancel">Cancel subscription');
    expect(html).toContain('This demonstration does not apply a discount or change your billing.');
  });

  it('posts the selected existing action with the same UID and gives accessible feedback', () => {
    const html = renderCancelPage('pause', 'demo_action');
    expect(html).toContain("fetch('/account/cancel/action'");
    expect(html).toContain('JSON.stringify({uid,action})');
    expect(html).toContain('role="status" aria-live="polite" aria-atomic="true"');
    expect(html).toContain('let submitting=false');
    expect(html).toContain('buttons.forEach(item=>{item.disabled=true;})');
    expect(html).toContain('buttons.forEach(item=>{item.disabled=false;})');
    expect(html).toContain('No subscription was actually paused.');
  });

  it('includes responsive mobile layout, keyboard focus styles, and safely escapes dynamic identities', () => {
    const html = renderCancelPage('control', 'demo" onfocus="alert(1)<script>');
    expect(html).toContain('name="viewport"');
    expect(html).toContain('@media(max-width:760px)');
    expect(html).toContain('@media(max-width:520px)');
    expect(html).toContain('.choice:focus-visible');
    expect(html).toContain('data-uid="demo&quot; onfocus=&quot;alert(1)&lt;script&gt;"');
    expect(html).not.toContain('data-uid="demo" onfocus="alert(1)<script>"');
    expect(html).toContain('href="/account?uid=demo%22%20onfocus%3D%22alert(1)%3Cscript%3E"');
  });
});
