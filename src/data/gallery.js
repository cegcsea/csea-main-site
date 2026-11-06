export const imageFiles = (prefix, count, extension = 'jpg') => Array.from({ length: count }, (_, index) => `${prefix}${index + 1}.${extension}`);;
export const galleryYears = [
  { label: '2025-26', groups: [{ title: 'Teachers’ Day', folder: 'csea-gallery-2026', files: imageFiles('td', 10) }] },
  { label: '2024-25', groups: [
    { title: 'Teachers’ Day', folder: 'csea-gallery-2025', files: imageFiles('td', 10) },
    { title: 'SYNC', folder: 'csea-gallery-2025', files: imageFiles('s', 12) },
    { title: 'HACKZ', folder: 'csea-gallery-2025', files: imageFiles('h', 12) },
    { title: 'ABACUS', folder: 'csea-gallery-2025', files: imageFiles('ab', 9) },
    { title: 'CSE Batch of 2025', folder: 'csea-gallery-2025', files: imageFiles('b25-', 6) },
  ] },
  { label: '2023-24', groups: [{ title: 'Gallery 2023-24', folder: 'csea-gallery-2024', files: [...imageFiles('', 11), '14.jpg', '15.jpg', '16.jpg', '17.jpeg', '18.jpg', '19.jpg', '21.jpg', '22.jpg', '24.jpg', '25.jpg', '26.jpg'] }] },
  { label: '2022-23', groups: [{ title: 'Gallery 2022-23', folder: 'csea-gallery-2023', files: imageFiles('', 21) }] },
];;
export const oldTab = new URLSearchParams(window.location.search).get('image_tab');;
