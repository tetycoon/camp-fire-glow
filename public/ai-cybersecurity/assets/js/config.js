/* Everything you need to confirm before launch is in this file. */
window.SITE = {
  // Where registrations go: the Google Apps Script web app link (ends in /exec). See README.md.
  // While this is empty, the form shows a labelled preview on your own computer,
  // and on a live site it sends people to WhatsApp instead of pretending to save.
  formEndpoint: '',

  // Shown in the form and on the button. Prices include 18% GST.
  session: {
    fee: '₹99',
    toolkit: '₹499'   // total when the resource toolkit is ticked
  },

  // Support contacts
  whatsapp: '917558133039',            // country code + number, digits only
  phoneDisplay: '+91 75581 33039',
  email: 'support@techtycoon.in',

  privacyUrl: '',                      // the link appears under the form once this is set
  measurementId: ''                    // Google Analytics 4 ID, e.g. 'G-XXXXXXXXXX'
};
