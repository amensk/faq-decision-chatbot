/**
 * config.js — Decision Tree Configuration for LegalEase Services
 *
 * Defines window.CHATBOT_CONFIG with a complete decision tree.
 *
 * Node types:
 *   "menu"    — displays a bot message + clickable option buttons
 *   "message" — displays a bot message, then auto-proceeds to `next`
 *               (or shows `options` if provided)
 *   "form"    — displays a bot message + a multi-field HTML form;
 *               collected values merge into sessionData
 *   "end"     — displays a closing bot message + "Start Over" button;
 *               triggers data export to console
 *
 * Each option/button object: { label: "...", next: "<nodeId>" }
 * Each form field:           { name, label, type, placeholder, required, options? }
 */

window.CHATBOT_CONFIG = {

  botName : 'Aria',

  greeting: "Hi! I'm Aria, your LegalEase virtual assistant. I can help you get a quote, schedule a deposition, answer FAQs, or connect you with our team. How can I help you today?",

  nodes: {

    /* ==============================================================
       ROOT — Main Menu
       ============================================================== */

    root: {
      type    : 'menu',
      message : 'What would you like to do?',
      options : [
        { label: 'Get a Quote',            next: 'quote_service_type' },
        { label: 'Schedule a Deposition',  next: 'sched_date'         },
        { label: 'FAQs',                   next: 'faq_menu'           },
        { label: 'Talk to a Human',        next: 'human_collect'      },
      ],
    },


    /* ==============================================================
       GET A QUOTE FLOW
       ============================================================== */

    quote_service_type: {
      type    : 'menu',
      message : 'Great! What type of legal proceeding do you need covered?',
      options : [
        { label: 'Deposition',       next: 'quote_location' },
        { label: 'Arbitration',      next: 'quote_location' },
        { label: 'EUO (Examination Under Oath)', next: 'quote_location' },
        { label: 'Video Conference / Remote',    next: 'quote_location' },
      ],
    },

    quote_location: {
      type    : 'menu',
      message : 'Which region is this proceeding located in?',
      options : [
        { label: 'Northeast (NY, NJ, CT, MA…)',  next: 'quote_contact' },
        { label: 'Southeast (FL, GA, NC, SC…)',  next: 'quote_contact' },
        { label: 'Midwest (IL, OH, MI, IN…)',    next: 'quote_contact' },
        { label: 'West (CA, WA, OR, NV…)',       next: 'quote_contact' },
        { label: 'Southwest (TX, AZ, NM, CO…)',  next: 'quote_contact' },
        { label: 'Remote / Virtual Only',        next: 'quote_contact' },
      ],
    },

    quote_contact: {
      type    : 'form',
      message : 'Almost there! Please share your contact details so we can send the quote to you.',
      fields  : [
        {
          name        : 'quote_name',
          label       : 'Full Name',
          type        : 'text',
          placeholder : 'Jane Smith',
          required    : true,
        },
        {
          name        : 'quote_email',
          label       : 'Email Address',
          type        : 'email',
          placeholder : 'jane@lawfirm.com',
          required    : true,
        },
        {
          name        : 'quote_firm',
          label       : 'Law Firm / Company',
          type        : 'text',
          placeholder : 'Smith & Associates',
          required    : false,
        },
      ],
      next: 'quote_end',
    },

    quote_end: {
      type    : 'end',
      message : "Thank you! We've received your request and will email your personalized quote <strong>within 1 business hour</strong>. If you need something sooner, don't hesitate to call us at (800) 555-0192.",
    },


    /* ==============================================================
       SCHEDULE A DEPOSITION FLOW
       ============================================================== */

    sched_date: {
      type    : 'menu',
      message : 'When do you need the deposition covered?',
      options : [
        { label: 'Today or Tomorrow (Rush)',     next: 'sched_location' },
        { label: 'Within the Next Week',         next: 'sched_location' },
        { label: 'Within the Next Month',        next: 'sched_location' },
        { label: 'More Than a Month Out',        next: 'sched_location' },
      ],
    },

    sched_location: {
      type    : 'menu',
      message : 'Will this deposition be in-person or remote?',
      options : [
        { label: 'In-Person',          next: 'sched_witnesses' },
        { label: 'Remote / Zoom',      next: 'sched_witnesses' },
        { label: 'Hybrid',             next: 'sched_witnesses' },
      ],
    },

    sched_witnesses: {
      type    : 'menu',
      message : 'How many witnesses will be deposed?',
      options : [
        { label: '1 Witness',           next: 'sched_contact' },
        { label: '2–3 Witnesses',       next: 'sched_contact' },
        { label: '4 or More Witnesses', next: 'sched_contact' },
        { label: "I'm Not Sure Yet",    next: 'sched_contact' },
      ],
    },

    sched_contact: {
      type    : 'form',
      message : "Perfect. Let's get your contact information so we can confirm availability and send a calendar invite.",
      fields  : [
        {
          name        : 'sched_name',
          label       : 'Your Name',
          type        : 'text',
          placeholder : 'John Doe',
          required    : true,
        },
        {
          name        : 'sched_email',
          label       : 'Email Address',
          type        : 'email',
          placeholder : 'john@lawfirm.com',
          required    : true,
        },
        {
          name        : 'sched_phone',
          label       : 'Phone Number',
          type        : 'tel',
          placeholder : '(555) 123-4567',
          required    : true,
        },
        {
          name        : 'sched_notes',
          label       : 'Additional Notes (optional)',
          type        : 'textarea',
          placeholder : 'Case name, specific date/time, special requirements…',
          required    : false,
        },
      ],
      next: 'sched_end',
    },

    sched_end: {
      type    : 'end',
      message : "You're all set! A scheduling coordinator will reach out to you <strong>within 2 business hours</strong> to confirm a certified reporter and send your calendar invite. Thank you for choosing LegalEase!",
    },


    /* ==============================================================
       FAQ FLOW
       ============================================================== */

    faq_menu: {
      type    : 'menu',
      message : 'What would you like to know?',
      options : [
        { label: 'What is court reporting?',       next: 'faq_what_is'     },
        { label: 'How much does it cost?',         next: 'faq_cost'        },
        { label: 'Do you offer video depositions?',next: 'faq_video'       },
        { label: 'What is your turnaround time?',  next: 'faq_turnaround'  },
      ],
    },

    faq_what_is: {
      type    : 'message',
      message : `<strong>Court reporting</strong> is the process of creating a verbatim written transcript of legal proceedings — depositions, trials, arbitrations, and more — using stenography or voice writing technology.<br><br>Our certified court reporters (CCR/RPR) produce legally admissible transcripts that are used by attorneys, courts, and insurance companies.`,
      options : [
        { label: 'Back to FAQ Menu',  next: 'faq_menu' },
        { label: 'Back to Main Menu', next: 'root'     },
      ],
    },

    faq_cost: {
      type    : 'message',
      message : `Pricing depends on the proceeding type, duration, and location. As a general guide:<br><br>
• <strong>Appearance fee:</strong> $75–$150 (per half-day)<br>
• <strong>Transcript (per page):</strong> $3.50–$5.50<br>
• <strong>Expedited / Same-day:</strong> additional surcharge applies<br>
• <strong>Video recording:</strong> starting at $250<br><br>
The best way to get an exact quote is to use our <em>Get a Quote</em> option!`,
      options : [
        { label: 'Get a Quote',       next: 'quote_service_type' },
        { label: 'Back to FAQ Menu',  next: 'faq_menu'           },
        { label: 'Back to Main Menu', next: 'root'               },
      ],
    },

    faq_video: {
      type    : 'message',
      message : `Yes! We offer <strong>full-service video depositions</strong> including:<br><br>
• HD multi-camera recording<br>
• Remote / Zoom-based depositions with a certified reporter<br>
• Synchronized transcript and video (SynchroText)<br>
• Secure cloud delivery of recordings<br><br>
Remote depositions are available nationwide with as little as 24 hours' notice.`,
      options : [
        { label: 'Schedule a Video Deposition', next: 'sched_date' },
        { label: 'Back to FAQ Menu',            next: 'faq_menu'   },
        { label: 'Back to Main Menu',           next: 'root'       },
      ],
    },

    faq_turnaround: {
      type    : 'message',
      message : `Our standard turnaround times are:<br><br>
• <strong>Standard transcript:</strong> 5–7 business days<br>
• <strong>Expedited (3-day):</strong> available for an additional fee<br>
• <strong>Daily / Same-day:</strong> available for urgent proceedings<br>
• <strong>Rough ASCII draft:</strong> same day (for immediate review)<br><br>
All transcripts are delivered securely via our online repository.`,
      options : [
        { label: 'Back to FAQ Menu',  next: 'faq_menu' },
        { label: 'Back to Main Menu', next: 'root'     },
      ],
    },


    /* ==============================================================
       TALK TO A HUMAN FLOW
       ============================================================== */

    human_collect: {
      type    : 'form',
      message : "Of course! Please share your name and phone number and a team member will call you right away.",
      fields  : [
        {
          name        : 'human_name',
          label       : 'Your Name',
          type        : 'text',
          placeholder : 'Alex Johnson',
          required    : true,
        },
        {
          name        : 'human_phone',
          label       : 'Phone Number',
          type        : 'tel',
          placeholder : '(555) 987-6543',
          required    : true,
        },
      ],
      next: 'human_end',
    },

    human_end: {
      type    : 'end',
      message : "Got it! A LegalEase team member will call you <strong>within 30 minutes</strong> during business hours (Mon–Fri, 8 AM–7 PM ET). If it's after hours, we'll reach you first thing the next business day.",
    },

  }, // end nodes

}; // end CHATBOT_CONFIG
