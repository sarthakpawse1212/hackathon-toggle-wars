import { offerCopy, type Arm } from './experiment.js';

interface PageCopy {
  eyebrow: string;
  title: string;
  description: string;
  offerTitle?: string;
  offerDescription?: string;
  offerAction?: string;
  offerActionValue?: 'keep' | 'accept_pause' | 'accept_discount';
}

const copyByArm: Record<Arm, PageCopy> = {
  control: {
    eyebrow: 'Cancellation options',
    title: 'Are you sure you want to cancel?',
    description: 'Your subscription will remain active until the end of your billing period.',
  },
  pause: {
    eyebrow: 'A little more flexibility',
    title: 'Would a short break help?',
    description: 'Take a break without losing your subscription or account preferences.',
    offerTitle: 'Pause your subscription for one month',
    offerDescription: 'In a real billing flow, this option would pause your plan for one month and keep your preferences. This demonstration does not change your subscription.',
    offerAction: 'Pause for one month',
    offerActionValue: 'accept_pause',
  },
  discount: {
    eyebrow: 'One last option',
    title: "Before you go, here's an offer",
    description: "We'd love to keep you with us.",
    offerTitle: 'Get 30% off for the next 3 months',
    offerDescription: 'In a real billing flow, this offer would reduce your plan price for three months. This demonstration does not apply a discount or change your billing.',
    offerAction: 'Accept 30% discount',
    offerActionValue: 'accept_discount',
  },
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]!);
}

function documentStart(title: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#f5f7fb"><title>${title} · Acme Workspace</title><style>
:root{font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#182230;background:#f5f7fb;font-synthesis:none;text-rendering:optimizeLegibility}
*{box-sizing:border-box}body{margin:0;min-width:320px;min-height:100vh;background:#f5f7fb;color:#182230}a{color:#2939a8;text-underline-offset:3px}
.topbar{height:68px;background:#fff;border-bottom:1px solid #e4e7ec}.topbar-inner{max-width:1120px;height:100%;margin:auto;padding:0 28px;display:flex;align-items:center;justify-content:space-between;gap:16px}
.brand{display:flex;align-items:center;gap:11px;color:#182230;text-decoration:none;font-size:15px;font-weight:700;letter-spacing:-.02em}.brand-mark{width:30px;height:30px;border-radius:9px;background:#202939;color:#fff;display:grid;place-items:center;font-size:15px;font-weight:700}.topbar-right{display:flex;align-items:center;gap:18px;color:#475467;font-size:13px}.topbar-label{font-weight:600;color:#344054}.avatar{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#eaecf0;color:#344054;font-size:11px;font-weight:700}
.page{width:min(100% - 40px,1040px);margin:42px auto 56px}.page-heading{margin:0 0 26px}.eyebrow{margin:0 0 8px;color:#475467;font-size:12px;font-weight:700;letter-spacing:.09em;text-transform:uppercase}.page-heading h1{margin:0;color:#101828;font-size:clamp(27px,4vw,36px);line-height:1.15;letter-spacing:-.04em}.page-heading p:not(.eyebrow){max-width:660px;margin:12px 0 0;color:#475467;font-size:16px;line-height:1.6}
.demo-note{display:flex;align-items:flex-start;gap:10px;margin:0 0 20px;padding:12px 14px;border:1px solid #d0d5dd;border-radius:10px;background:#fff;color:#344054;font-size:13px;line-height:1.5}.demo-note strong{color:#182230}.demo-icon{flex:none;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#eef2ff;color:#2939a8;font-size:12px;font-weight:800}
.content-grid{display:grid;grid-template-columns:minmax(245px,.78fr) minmax(0,1.5fr);align-items:start;gap:20px}.card{border:1px solid #e4e7ec;border-radius:14px;background:#fff;box-shadow:0 2px 5px rgba(16,24,40,.035)}.plan-card{padding:22px}.card-heading{margin:0 0 18px;color:#344054;font-size:13px;font-weight:650}.plan-name{margin:0;color:#101828;font-size:21px;font-weight:700;letter-spacing:-.025em}.plan-price{margin:7px 0 20px;color:#475467;font-size:14px}.plan-price strong{color:#182230;font-size:19px}.plan-status{display:inline-flex;align-items:center;gap:7px;padding:5px 9px;border-radius:999px;background:#ecfdf3;color:#027a48;font-size:12px;font-weight:650}.status-dot{width:7px;height:7px;border-radius:50%;background:#12b76a}.plan-divider{height:1px;margin:18px 0;border:0;background:#eaecf0}.plan-detail{display:flex;justify-content:space-between;gap:12px;margin:10px 0;color:#475467;font-size:13px}.plan-detail strong{color:#344054;font-weight:600;text-align:right}.plan-caption{margin:17px 0 0;color:#667085;font-size:12px;line-height:1.5}
.cancel-card{padding:clamp(22px,4vw,34px)}.cancel-card .eyebrow{margin-bottom:10px}.cancel-card h2{margin:0;color:#101828;font-size:clamp(22px,3vw,28px);line-height:1.2;letter-spacing:-.035em}.cancel-description{margin:11px 0 0;color:#475467;font-size:15px;line-height:1.6}.offer-card{margin:22px 0 0;padding:18px;border:1px solid #c7d2fe;border-radius:11px;background:#f8f9ff}.offer-label{margin:0 0 8px;color:#3447a5;font-size:11px;font-weight:750;letter-spacing:.08em;text-transform:uppercase}.offer-card h3{margin:0;color:#182230;font-size:17px;line-height:1.4;letter-spacing:-.015em}.offer-card p:last-child{margin:8px 0 0;color:#475467;font-size:13px;line-height:1.55}
.actions-heading{margin:24px 0 12px;color:#344054;font-size:13px;font-weight:650}.actions{display:flex;flex-wrap:wrap;gap:10px}.choice{min-height:48px;padding:11px 16px;border:1px solid #98a2b3;border-radius:9px;background:#fff;color:#182230;font:inherit;font-size:14px;font-weight:650;line-height:1.3;cursor:pointer}.choice:hover:not(:disabled){background:#f9fafb;border-color:#667085}.choice:focus-visible,.back-link:focus-visible{outline:3px solid #6172f3;outline-offset:3px}.choice:disabled{cursor:wait;opacity:.65}.action-feedback{min-height:25px;margin:15px 0 0;color:#344054;font-size:13px;line-height:1.55}.action-feedback:empty{min-height:8px}.footer{max-width:1040px;margin:0 auto;padding:0 0 34px;color:#667085;font-size:12px}.footer-inner{display:flex;justify-content:space-between;gap:16px;border-top:1px solid #e4e7ec;padding:18px 0}.back-link{font-size:13px;font-weight:600;text-decoration:none}.back-link:hover{text-decoration:underline}.footer-note{text-align:right}
.account-card{max-width:660px;padding:26px}.account-card h2{margin:0;color:#101828;font-size:22px;letter-spacing:-.025em}.account-card p{color:#475467;font-size:14px;line-height:1.6}.account-actions{margin-top:22px}
@media(max-width:760px){.page{margin-top:30px}.content-grid{grid-template-columns:1fr}.plan-card{order:2}.cancel-card{order:1}.footer{width:calc(100% - 40px)}.footer-inner{padding-top:16px}}
@media(max-width:520px){.topbar{height:60px}.topbar-inner{padding:0 18px}.topbar-right{gap:10px}.page{width:calc(100% - 32px);margin:26px auto 38px}.page-heading{margin-bottom:20px}.demo-note{font-size:12px}.cancel-card{padding:21px 18px}.actions{display:grid;grid-template-columns:1fr}.choice{width:100%;min-height:50px}.plan-card{padding:20px}.footer{width:calc(100% - 32px);padding-bottom:24px}.footer-inner{flex-direction:column}.footer-note{text-align:left}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important}}
</style></head><body>`;
}

function pageHeader(uid: string): string {
  return `<header class="topbar"><div class="topbar-inner"><a class="brand" href="/account?uid=${encodeURIComponent(uid)}" aria-label="Acme Workspace account home"><span class="brand-mark" aria-hidden="true">A</span><span>Acme Workspace</span></a><div class="topbar-right"><span class="topbar-label">Billing</span><span class="avatar" aria-label="Demo account">JD</span></div></div></header>`;
}

function planSummary(): string {
  return `<aside class="card plan-card" aria-labelledby="plan-title"><h2 class="card-heading" id="plan-title">Your subscription</h2><p class="plan-name">Acme Pro</p><p class="plan-price"><strong>$24</strong> / month</p><span class="plan-status"><span class="status-dot" aria-hidden="true"></span>Active</span><hr class="plan-divider"><p class="plan-detail"><span>Billing cycle</span><strong>Monthly</strong></p><p class="plan-detail"><span>Next billing date</span><strong>December 18, 2026</strong></p><p class="plan-caption">Example plan details for this simulated demonstration.</p></aside>`;
}

function demoNote(): string {
  return `<p class="demo-note" id="demo-disclosure"><span class="demo-icon" aria-hidden="true">i</span><span><strong>Demo experience.</strong> This is not connected to a billing provider. Choices are simulated; no subscription, payment, or account settings will change.</span></p>`;
}

export function renderCancelPage(arm: Arm, uid: string): string {
  const safeUid = escapeHtml(uid);
  const pageCopy = copyByArm[arm];
  const offer = offerCopy(arm);
  const offerCard = offer && pageCopy.offerTitle && pageCopy.offerAction && pageCopy.offerActionValue
    ? `<article class="offer-card" aria-labelledby="offer-title"><p class="offer-label">Available option</p><h3 id="offer-title">${pageCopy.offerTitle}</h3><p>${pageCopy.offerDescription}</p></article>`
    : '';
  const offerAction = pageCopy.offerAction && pageCopy.offerActionValue
    ? `<button class="choice" type="button" data-action="${pageCopy.offerActionValue}">${pageCopy.offerAction}</button>`
    : '';
  const keepAction = arm === 'control'
    ? '<button class="choice" type="button" data-action="keep">Keep my subscription</button>'
    : '';
  return `${documentStart('Manage subscription')}${pageHeader(uid)}<main class="page" data-uid="${safeUid}">
  <div class="page-heading"><p class="eyebrow">Billing / Subscription</p><h1>Manage your plan</h1><p>Review your subscription details and choose what works best for you.</p></div>
  ${demoNote()}
  <div class="content-grid">${planSummary()}<section class="card cancel-card" aria-labelledby="cancel-title"><p class="eyebrow">${pageCopy.eyebrow}</p><h2 id="cancel-title">${pageCopy.title}</h2><p class="cancel-description">${pageCopy.description}</p>
  ${offerCard}<p class="actions-heading">Choose an option</p><div class="actions">${offerAction}<button class="choice" type="button" data-action="cancel">Cancel subscription</button>${keepAction}</div>
  <p class="action-feedback" id="action-feedback" role="status" aria-live="polite" aria-atomic="true"></p></section></div>
</main><footer class="footer"><div class="footer-inner"><a class="back-link" href="/account?uid=${encodeURIComponent(uid)}">← Back to account</a><span class="footer-note">Acme Workspace · Billing demonstration</span></div></footer>
<script>
const uid=document.querySelector('main').dataset.uid;
const buttons=[...document.querySelectorAll('[data-action]')];
const feedback=document.querySelector('#action-feedback');
const messages={
  keep:'Your choice was recorded in this simulation. No subscription or billing settings changed.',
  accept_pause:'Your pause choice was recorded in this simulation. No subscription was actually paused.',
  accept_discount:'Your discount choice was recorded in this simulation. No price change was applied.',
  cancel:'Your cancellation choice was recorded in this simulation. No real subscription was cancelled.'
};
let submitting=false;
buttons.forEach(button=>button.addEventListener('click',async()=>{
  if(submitting)return;
  submitting=true;
  buttons.forEach(item=>{item.disabled=true;});
  feedback.textContent='Recording your simulated choice…';
  try{
    const action=button.dataset.action;
    const response=await fetch('/account/cancel/action',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({uid,action})});
    if(!response.ok)throw new Error(response.status===409?'This cancellation flow has already ended. Reload the page to start again.':'We could not record that choice. Please try again.');
    await response.json();
    feedback.textContent=messages[action]||'Your simulated choice was recorded.';
  }catch(error){
    feedback.textContent=error instanceof Error?error.message:'We could not record that choice. Please try again.';
    submitting=false;
    buttons.forEach(item=>{item.disabled=false;});
  }
}));
</script></body></html>`;
}

export function renderAccountPage(uid: string): string {
  const safeUid = escapeHtml(uid);
  return `${documentStart('Account')}${pageHeader(uid)}<main class="page" data-uid="${safeUid}">
  <div class="page-heading"><p class="eyebrow">Acme Workspace / Account</p><h1>Account overview</h1><p>Your workspace and subscription details for this demonstration.</p></div>
  ${demoNote()}<section class="card account-card" aria-labelledby="account-plan-title"><h2 id="account-plan-title">Acme Pro</h2><p>Active monthly plan · $24 per month</p><p>These example details are not connected to a billing provider.</p><div class="account-actions"><a class="choice" href="/account/cancel?uid=${encodeURIComponent(uid)}">Manage subscription</a></div></section>
</main><footer class="footer"><div class="footer-inner"><span class="footer-note">Acme Workspace · Billing demonstration</span><span class="footer-note">All changes are simulated.</span></div></footer></body></html>`;
}
