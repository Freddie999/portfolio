const media = '../../reports/drone-obstacles/';
const esc = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function figure({file, title, alt, caption, detectionCrop = false, id, eager = false}) {
  const versions = {'electrical-substation.jpg': 'detection3', 'storage-tank.jpg': 'detection2'};
  const url = media + file + (detectionCrop ? `?v=${versions[file] || 'detection1'}` : '');
  const cropSize = file === 'electrical-substation.jpg' ? 3222 : 1500;
  return `<figure class="study-figure"${id ? ` id="${id}"` : ''}>
    <a class="figure-trigger" href="${url}" aria-label="Enlarge ${esc(title)}">
      <img src="${url}" alt="${esc(alt)}" ${detectionCrop ? `width="${cropSize}" height="${cropSize}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>
      <span class="expand-icon" aria-hidden="true">⤢</span>
    </a>
    <figcaption><strong>${esc(title)}</strong><span>${esc(caption)}</span></figcaption>
  </figure>`;
}

const examples = [
  ['communication-tower.jpg','Communication tower','Detector box around the tower in a wooded clearing.','24 confirmed alerts. The box encloses the tower in the clearing.'],
  ['light-mast.jpg','Light mast','Light pole on the edge of a baseball field.','79 confirmed alerts. The mast stands along the edge of a ball field.'],
  ['stack-or-steeple.jpg','Stack or steeple','A projection casts a shadow on a peaked roof.','11 confirmed alerts. This roof shows the steeple form of the combined class.'],
  ['storage-tank.jpg','Storage tank','One isolated circular tank with a storage tank detection box around its roof.','One of 15 confirmed tank alerts in Atlanta. This crop contains one saved detection, centered on the circular roof.'],
  ['electrical-substation.jpg','Electrical substation','Full validation scene with the fenced substation visible, its predicted box in green and a communication-tower prediction in blue.','Validation scene. The green site box clears all four image edges and scored 0.433 against the 0.20 cutoff. The blue box is a communication-tower prediction. Lightning-rod candidates are excluded from this view.'],
  ['lightning-rod-tower.jpg','Lightning rod tower','A slender pole casts a shadow between two playing fields.','9 confirmed alerts carried this label. I excluded the class from formal scoring.']
];

export function droneReport(project) {
  const tower = {file:'transmission-tower.jpg', title:'Power transmission tower', alt:'Detection box labeled power transmission tower beside a road.', caption:'One of 26 confirmed alerts labeled power transmission tower. The outline shows the box the detector saved.', detectionCrop:true, eager:true};
  return `<article class="study frame">
  <header class="study-head" id="question">
    <a class="back-link mono" href="../../work/">← All work</a>
    <p class="study-byline">${esc(project.short)}</p>
    <h1>${esc(project.title)}</h1>
    <p class="study-deck">A tower can be just a few pixels wide in an aerial photograph, while its shadow stretches across a clearing. I trained a detector to find towers and other obstacles to low-flying drones, then used their shadows to estimate their heights.</p>
    <div class="study-actions"><a class="button study-3d" href="${media}explore/">Explore the results in 3D <span aria-hidden="true">↗</span></a><span>An interactive map with every test obstacle at its true height</span></div>
    <nav class="study-nav" aria-label="Report sections"><a href="#visual-results">Examples</a><a href="#method">Method</a><a href="#results">Results</a><a href="#limits">Limitations</a></nav>
  </header>

  <section id="visual-results" class="study-section first-section">
    <div class="study-lead">
      ${figure(tower)}
      <div class="lead-copy"><h2>What does the detector find?</h2>
      <p>On low-altitude routes, a single unmapped tower matters. I trained a detector to flag tall structures for review, starting with inventory records that listed obstacles at least 30 m high.</p>
      <p>This Atlanta transmission tower passed both stages of the detector. Its shadow gave a height estimate of <strong>29.5 m</strong>. Confirming the structure and measuring its height are two separate judgments.</p>
      <p class="study-note">The Atlanta examples use imagery at about 3.3 cm per pixel. The substation example uses a separate validation scene at 4.1 cm per pixel. Each box and class name comes from the saved detection. Select any figure to inspect it.</p></div>
    </div>
    <h3>Detection examples by class</h3>
    <p class="narrative">In Atlanta I confirmed 165 obstacle locations. The class counts below refer to that survey. For the substation, I show a validation scene where the entire yard fits in one image.</p>
    <div class="study-gallery">${examples.map(([file,title,alt,caption])=>figure({file,title,alt,caption,detectionCrop:true})).join('\n')}</div>
    <p class="study-note">Aerial imagery © Nearmap. The crops retain the original image resolution.</p>
  </section>

  <section id="method" class="study-section">
    <h2>How does it work?</h2>
    <p id="data" class="narrative">I reviewed about 3,200 images in CVAT, correcting boxes and adding missed structures. I trained on 3,124 scenes from six cities and chose thresholds on 856 scenes from five other cities. Here is how the transmission tower at the top of the page moved through the system.</p>
    <ol class="study-steps">
      <li><h3>Find a candidate</h3><p>Deformable DETR scanned a 128 m scene at about 12 cm per pixel. Its candidate box for this tower received a detector score of <strong>0.1502</strong>.</p></li>
      <li><h3>Check the location</h3><p>A ResNet-50 verifier examined an 18 m crop and a 54 m context view from the finer imagery. The combined score reached <strong>0.9995</strong>, above the 0.945 alert threshold.</p></li>
      <li><h3>Measure the shadow</h3><p>The estimator traced <strong>39.96 m</strong> of shadow. At a solar elevation of 36.46°, the estimated height was 39.96 × tan(36.46°) = <strong>29.5 m</strong>.</p></li>
    </ol>
    ${figure({file:'detection-workflow.png',title:'From aerial scene to reviewed alert',alt:'Workflow diagram showing labels, detector proposals, verifier crops, score combination, alert locations and shadow heights.',caption:'Overlapping detections are merged into one alert per place. A shadow-quality check determines how height is estimated.'})}
  </section>

  <section id="results" class="study-section">
    <h2>How well does it work?</h2>
    <p class="narrative">Before training, I set a target of 90% recall with at most two false alerts per square kilometre. At the fixed threshold, recall ranged from <strong>91.5% to 94.7%</strong> across three held-out tests at 3–4 cm per pixel. Reviewed false-alert densities ranged from 0 to 1.4 per km² on randomly sampled ground.</p>
    <div class="study-pair">
    ${figure({file:'held-out-recall.png',title:'Recall on three held-out aerial imagery tests',alt:'Fresh light-mast test 248 of 266, 93.2%. Tampa and south Atlanta 118 of 129, 91.5%. Memphis, Oklahoma City and Portland 198 of 209, 94.7%.',caption:'Each dot is the share of labeled obstacles found. Bars are 95% cluster-bootstrap intervals. The dashed line is the 90% target.'})}
    ${figure({file:'validation-precision-recall.png',id:'validation-precision-recall',title:'Precision–recall on validation scenes',alt:'Precision plotted against recall for 729 obstacles across five validation cities. Average precision is 0.951.',caption:'The circle marks the default threshold (98.9% precision, 89.0% recall). The square marks a looser threshold that found 23 more obstacles (96.3% precision, 92.2% recall).'})}
    </div>
    <div class="study-cities">
    <h3>What does that mean across a city?</h3>
    <p class="narrative">Precision was <strong>96% in Memphis</strong> and <strong>55% in Atlanta</strong>, even though the detector raised false alerts at a similar rate in both. The difference is mostly how common tall obstacles were in the ground I tested.</p>
    <div class="study-pair">
    ${figure({file:'memphis_map.jpg',title:'Memphis: scenes around known obstacles',alt:'Map of the Memphis test with 69 obstacles found, two missed, three false alerts and 100 randomly placed scenes.',caption:'Orange dots are obstacles the detector found, white circles are the two it missed, and crosses are false alerts. Small gray squares are the random scenes. Basemap © OpenStreetMap contributors.'})}
    ${figure({file:'atlanta_map.jpg',title:'Atlanta: one whole area, every alert reviewed',alt:'Map of 165 confirmed places, 131 false alerts and two uncertain places in the Atlanta survey.',caption:'Orange dots are confirmed obstacles, crosses are false alerts, and gray circles are uncertain. Basemap © OpenStreetMap contributors.'})}
    </div>
    <div class="study-table"><table>
      <thead><tr><th scope="col"></th><th scope="col">Memphis</th><th scope="col">Atlanta</th></tr></thead>
      <tbody>
        <tr><th scope="row">Ground tested</th><td>176 small scenes, 1.4 km² in total: 76 at recorded obstacle sites and 100 at random</td><td>One continuous area of 91 km²</td></tr>
        <tr><th scope="row">Real obstacles</th><td>Found 69 of 71 (97%)</td><td>Confirmed 165; the total is unknown</td></tr>
        <tr><th scope="row">Real obstacles per km²</th><td>About 50</td><td>About 2 confirmed</td></tr>
        <tr><th scope="row">False alerts</th><td>3</td><td>131, plus 2 uncertain</td></tr>
        <tr><th scope="row">False alerts per km²</th><td>1.2 on the random scenes</td><td>1.4</td></tr>
        <tr><th scope="row">Precision</th><td><strong>96%</strong></td><td><strong>55%</strong></td></tr>
      </tbody>
    </table></div>
    <p class="narrative"><strong>Why the gap?</strong> Most Memphis alerts came from scenes picked around known obstacles, so most of them were real. Atlanta is closer to everyday use: a whole area where tall obstacles are rare, so a similar false-alert rate fills almost half the list. A reviewer there still checks 298 places instead of searching 91 km².</p>
    <p class="study-note">Memphis had the highest recall of the three new test cities; Portland reached 94% and Oklahoma City 92%. The Memphis false-alert rate is a rough figure, based on one false alert in 0.8 km² of random scenes. Flagged structures that were real but missing from the Memphis answer key are left out of its counts. Atlanta’s inventory is incomplete, so I can’t measure recall there.</p>
    </div>
    <a class="study-explore" href="${media}explore/">
      <img src="${media}explore-preview.jpg" alt="The 3D explorer: a side panel with recall, precision and a threshold slider beside a dark map of Memphis, where found obstacles stand as blue columns at their true heights." width="1440" height="900" loading="lazy">
      <div><p class="eyebrow mono">Interactive</p><h3>Explore the results in 3D</h3><p>Fly over Memphis, Oklahoma City and Portland with every scored obstacle standing at its true height. Move the threshold to see which obstacles the system finds or misses, or switch to the Atlanta run I reviewed.</p><span class="button study-3d">Open the 3D explorer <span aria-hidden="true">↗</span></span><p class="study-note">Basemap © OpenStreetMap contributors, OpenMapTiles and OpenFreeMap.</p></div>
    </a>
  </section>

  <section id="limits" class="study-section">
    <h2>Where does it struggle?</h2>
    <p class="narrative">A high score can still send a reviewer to the wrong place. These two Atlanta alerts both carried the communication-tower label and passed the same threshold.</p>
    <div class="study-pair review-pair">
    ${figure({file:'communication-tower.jpg',title:'Confirmed tower',alt:'Detector box labeled communication tower around the confirmed structure in a clearing.',caption:'I confirmed an obstacle at this location. The alert was retained in the Atlanta count.',detectionCrop:true})}
    ${figure({file:'rejected-tower.jpg',title:'False tower alert',alt:'Amber detector box labeled communication tower over a roof near trees.',caption:'The combined score was 0.998. I rejected this location during the imagery review. The recorded verdict does not identify what triggered the model.',detectionCrop:true})}
    </div>
    <h3 id="heights">When is a height estimate useful?</h3>
    <p class="narrative">The transmission tower’s clear shadow yielded 29.5 m. At the ball-field light mast in the gallery, the shadow failed the clarity check. The system supplied the class-typical height of <strong>24 m</strong>. That value comes from the class prior.</p>
    <div class="study-pair">
    ${figure({file:'heights_error_v3.png',title:'Height error against FAA references',alt:'Median absolute percentage error was 11.4% for 25 clear shadows, 31.2% for 191 class-based estimates, and 29.7% across all 216 reference obstacles.',caption:'Only 25 of 216 reference obstacles had a clear shadow. Median absolute percentage error rose from 11.4% for those shadows to 31.2% for the 191 fallback estimates.'})}
    ${figure({file:'estimated-versus-faa.png',title:'Individual estimates against FAA heights',alt:'Scatterplot of estimated and FAA reference heights with a one-to-one line and a band showing deviations of 20%.',caption:'The diagonal marks exact agreement. Points outside the band differ from the FAA reference by more than 20%.'})}
    </div>
    <p class="narrative">I was the sole annotator and reviewer. When I relabeled a sample of the three-city test without seeing my first answers, 44 of 45 labels agreed. An independent review and more precise capture times would strengthen the detection and height evaluations.</p>
    <details class="study-extra"><summary>Inspect training and class-level charts</summary><div class="study-pair">
    ${figure({file:'det_loss.png',title:'Training and validation loss',alt:'Training loss decreases while validation loss remains nearly flat.',caption:'I selected the checkpoint using validation detections at a fixed false-alert budget.'})}
    ${figure({file:'det_found.png',title:'Checkpoint selection',alt:'Detection recall by epoch at two false-alert targets.',caption:'The detector alone reached about 76% validation recall at the selected checkpoint, epoch 13.'})}
    ${figure({file:'per_class.png',title:'Validation recall by class',alt:'Class-level recall is highest for communication towers and lowest for stacks and steeples.',caption:'The detector found 95% of communication towers and 74% of stacks and steeples on validation.'})}
    ${figure({file:'tradeoff.png',title:'Recall and false-alert density',alt:'Validation recall increases as the false-alert allowance grows.',caption:'A looser cutoff recovers more obstacles and increases the number of alerts to review.'})}
    </div></details>
  </section>
  <footer class="study-links"><a class="button study-3d" href="${media}explore/">Explore the results in 3D ↗</a><a class="button" href="${esc(project.demo)}">Extended report ↗</a><a class="text-link" href="${esc(project.code)}">Code and notebooks ↗</a></footer>
  </article>
  <dialog id="study-viewer" aria-labelledby="viewer-title"><header><h2 id="viewer-title"></h2><button type="button" data-close aria-label="Close figure">Close ×</button></header><div class="viewer-scroll" tabindex="0" aria-label="Enlarged figure"><div class="viewer-image"><img alt="Selected study figure"></div></div><p id="viewer-caption"></p><footer><button type="button" data-prev>← Previous</button><button type="button" data-zoom aria-pressed="false">Zoom in</button><button type="button" data-next>Next →</button></footer></dialog>`;
}
