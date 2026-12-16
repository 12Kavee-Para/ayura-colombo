// A single footer for every route. The emblem turns only as it enters view.
import {ico,ornament} from './icons.mjs';
import {treatments,timeOf} from './content.mjs';
const ingredients=['Narayana & sesame oils','Brahmi & king coconut oils','Nika leaves, red rice & turmeric','Cinnamon leaf & lemongrass','Sandalwood & aloe vera'];

export function footerMarkup({a,path,info,socials,domain}){
 return `<footer>
<div class="footer-art">
  <a class="lotus-turn" href="/" data-fade-link aria-label="AYURA home"><img src="/assets/lotus-still.svg" data-turn="/assets/lotus-turn.svg" alt="" width="560" height="460" loading="lazy"></a>
  <div class="canopy"><img src="/assets/ayura-forest.webp" alt="Ayura" width="2171" height="724" loading="lazy" decoding="async"></div>
</div>
<div class="wrap">
  <div class="footer-top">
    <div><h3>Explore</h3>${a('/','Home')}${a('/#treatments','Treatments')}${a('/our-story/','Our Story')}${a('/contact/','Contact Us')}</div>
    <div><h3>Treatments</h3>${treatments.map(x=>a(path(x),x.name)).join('')}</div>
    <div><h3>Plan your visit</h3><ul class="info">${info}</ul>${a('/contact/#appointment','Request an appointment'+ico('arrow',19),'underline')}${socials}</div>
  </div>
  ${ornament}
  <div class="footnote"><span>© 2026 AYURA · ${domain}</span><span>Images illustrate the treatments. Individual experiences vary.</span></div>
</div>
</footer>`;
}

export function treatmentIndex({a,path,picture,esc}){
 return `<section class="treatment-section" id="treatments" aria-labelledby="treatment-heading">
  <div class="wrap">
    <div class="treatment-heading">
      <span class="tag">Treatments</span>
      <h2 id="treatment-heading">Our signature <em>treatments</em></h2>
      <p>Select a treatment to read about it.</p>
    </div>
    <div class="therapy-track">
      <div class="therapy-stage">
        <ol id="treatment-list">${treatments.map((x,i)=>`
          <li class="treatment-row">
            <h3><button type="button" class="therapy-select" id="therapy-${i}" aria-controls="preview-${i}" aria-expanded="false">
              <span class="row-no" aria-hidden="true">0${i+1}</span>
              <span class="name">${x.name}</span>
              <span class="row-time">${ico('clock',16)}${timeOf(x)} min</span>
            </button></h3>
          </li>`).join('')}
        </ol>
        <div class="therapy-deck">
          <div class="overview">${picture('steamed-poultices','(max-width:760px) 100vw, 50vw')}</div>
          ${treatments.map((x,i)=>`<article class="row-panel" id="preview-${i}" aria-labelledby="therapy-${i}">
            ${a(path(x),`<div class="row-frame"><div class="row-depth">${picture(x.photo,'(max-width:760px) 100vw, 50vw',false,'service-photo')}</div></div>`,'row-link '+x.photo,'aria-label="View '+x.name+' treatment"')}
            <div class="photo-caption">
              <span class="kind">0${i+1} · ${x.kind}</span>
              <h3>${a(path(x),x.name)}</h3>
              <p>${esc(x.intro)}</p>
              <dl>
                <div><dt>Duration</dt><dd>${ico('clock',16)}${timeOf(x)} min</dd></div>
                <div><dt>Ingredients</dt><dd>${esc(ingredients[i])}</dd></div>
              </dl>
              <div class="panel-actions">
                ${a('/contact/?treatment='+x.slug+'#appointment','<div class="inner">Book this treatment</div><div class="circle" aria-hidden="true"><span>→</span></div>','button-02')}
                ${a('/contact/?treatment='+x.slug+'&enquiry=1#appointment','Ask a therapist','ask')}
              </div>
            </div>
          </article>`).join('')}
        </div>
      </div>
    </div>
  </div>
</section>`;
}
