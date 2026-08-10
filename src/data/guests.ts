export interface Guest {
  name: string;
  slug: string;
  amount: number;
  paid?: number;
  tone: string;
  ornament: string;
}

export const guests: Guest[] = [
  { name: 'Daniel Uribe', slug: 'daniel-uribe', amount: 6257.47, paid: 1651.595, tone: 'from-[#b84b3e] to-[#6f241f]', ornament: 'DU' },
  { name: 'Claudia Uribe', slug: 'claudia-uribe', amount: 6257.47, paid: 1651.595, tone: 'from-[#d59d66] to-[#9d4c35]', ornament: 'CU' },
  { name: 'Rodrigo Calderon', slug: 'rodrigo-calderon', amount: 445, tone: 'from-[#376a5d] to-[#163c36]', ornament: 'RC' },
  { name: 'Rodrigo Uribe', slug: 'rodrigo-uribe', amount: 445, tone: 'from-[#be5546] to-[#722720]', ornament: 'RU' },
  { name: 'Veronica Ferreyra', slug: 'veronica-ferreyra', amount: 445, tone: 'from-[#5e8478] to-[#234b43]', ornament: 'VF' },
  { name: 'Diego Calderon', slug: 'diego-calderon', amount: 445, tone: 'from-[#c48c5d] to-[#7e3d2d]', ornament: 'DC' },
  { name: 'Brayan Uribe', slug: 'brayan-uribe', amount: 445, tone: 'from-[#3e7164] to-[#183e37]', ornament: 'BU' },
  { name: 'Sergio Uribe', slug: 'sergio-uribe', amount: 445, tone: 'from-[#b94b3d] to-[#67251f]', ornament: 'SU' },
  { name: 'Salvador Uribe', slug: 'salvador-uribe', amount: 445, tone: 'from-[#c89860] to-[#795033]', ornament: 'SA' },
  { name: 'Luz Maria Morales', slug: 'luz-maria-morales', amount: 445, tone: 'from-[#527d6d] to-[#1c493f]', ornament: 'LM' },
  { name: 'Adilene Salas', slug: 'adilene-salas', amount: 445, tone: 'from-[#bc5549] to-[#762b26]', ornament: 'AS' },
];

export const cabinPhotos = ['b2f2a608-92c8-41b0-a768-c375f5f87bdd.webp','95a024f2-6676-49ee-8260-e708bea3beff.avif','5e93b59b-f49f-4fb6-ac2c-37f19332d250.avif','30c92bad-9fae-4c1d-b7a7-c57e8494175d.jpg','4d7eabb5-8080-431b-bec1-101c96b1c2ce.avif','d8b5354b-8328-4e29-b0b3-b80f28d897ad.jpeg','71067463-0f77-4dce-9cdb-984271ce270f.jpeg','cab52c0f-01c5-427b-be0f-1f6f2935d8da.avif','4a0569a6-e795-41ce-826c-4caba447dee9.avif','e9f5a8bf-716c-488b-a383-bad1c31c4712.jpeg','aa01782e-e669-459b-b66c-7fc9b0e2e7b0.jpeg','a9ff4fee-488f-4ea9-9247-f4f56bb803c1.jpeg','b7573393-94c0-4fa2-a9cd-e56b695d6e94.avif'].map((name) => `/lugar/${name}`);
