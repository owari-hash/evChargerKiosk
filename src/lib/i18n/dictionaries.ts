import { DEFAULT_LOCALE, type Locale } from './config';
import type { ConnectorStatus, StationAvailability } from '@/lib/types';

/**
 * All user-facing copy lives here. `en` is the shape of record — every key must
 * also exist in `mn`, which TypeScript enforces via the `Dictionary` annotation.
 *
 * Keep keys grouped by the surface they appear on. Interpolation uses {name}
 * placeholders resolved by `format()` in ./index.ts.
 */
export const en = {
  common: {
    appTagline: 'Charge your car with confidence',
    signIn: 'Sign in',
    signOut: 'Sign out',
    createAccount: 'Create account',
    myAccount: 'My account',
    save: 'Save',
    saving: 'Saving…',
    saved: 'Saved',
    cancel: 'Cancel',
    edit: 'Edit',
    close: 'Close',
    back: 'Back',
    retry: 'Try again',
    loading: 'Loading…',
    search: 'Search',
    clear: 'Clear',
    remove: 'Remove',
    add: 'Add',
    confirm: 'Confirm',
    optional: 'optional',
    required: 'required',
    somethingWentWrong: 'Something went wrong. Please try again.',
    networkError: 'We could not reach the server. Check your connection and try again.',
    toggleNav: 'Toggle navigation',
    toggleTheme: 'Switch theme',
    language: 'Language',
  },

  nav: {
    home: 'Home',
    stations: 'Find a charger',
    pricing: 'Pricing',
    help: 'Help',
    partners: 'Partner with us',
    contact: 'Contact',
    download: 'Get the app',
  },
  feedback: {
    link: 'Feedback',
    title: 'Feedback',
    subtitle: 'Feedback and partnership requests',
    phoneLabel: 'Phone number',
    phoneRequired: 'Enter your phone number.',
    messageLabel: 'Message',
    messagePlaceholder: 'What could be better, or what went wrong?',
    messageRequired: 'Write your message.',
    send: 'Send',
    sent: 'Thanks — your feedback was sent.',
    failed: 'Could not send. Please try again.',
  },
  headerStatus: {
    online: 'Online',
    offline: 'Offline',
  },

  footer: {
    rights: '© {year} Жиркто ХХК. All rights reserved.',
    terms: 'Terms',
    privacy: 'Privacy',
    payments: 'Payment methods',
  },

  status: {
    connector: {
      Available: 'Available',
      Preparing: 'Preparing',
      Charging: 'Charging',
      SuspendedEV: 'Paused by car',
      SuspendedEVSE: 'Paused by station',
      Finishing: 'Finishing',
      Reserved: 'Reserved',
      Unavailable: 'Unavailable',
      Faulted: 'Out of order',
    } as Record<ConnectorStatus, string>,
    availability: {
      available: 'Active',
      busy: 'Busy',
      offline: 'Offline',
      unknown: 'Status unknown',
    } as Record<StationAvailability, string>,
  },
  account: {
    nav: {
      overview: 'Settings',
      wallet: 'Wallet',
      security: 'Security',
      sessions: 'Sessions',
      ebarimt: 'E-Barimt',
    },
    title: 'My account',
    signedInAs: 'Signed in as {email}',
    verified: 'Verified',
    notVerified: 'Not verified',
    manage: 'Manage',
    statusTitle: 'Account status',
    emailLabel: 'Email address',
    confirmEmail: 'Confirm email',
    mobileLabel: 'Mobile number',
    noNumberYet: 'No number added yet',
    noEmailYet: 'No email added',
    addEmail: 'Add email',
    verifyNumber: 'Verify number',

    profile: {
      title: 'Your details',
      nameLabel: 'Name',
      phonePlaceholder: '+976 9911 2233',
      languageLabel: 'Language',
      languageHint: 'Used for emails and text messages we send you.',
      saveFailed: 'Could not save your details. Please try again.',
      networkError: 'Could not reach the server. Please check your connection and try again.',
      phoneHintPrefix: 'Verify your new number on the',
      emailHintPrefix: 'Verify your new email on the',
      hintSuffix: 'tab.',
      vehicleTitle: 'Your vehicle',
      vehicleHint: 'Shown on an active charging session, so you can tell it apart from others at the same station.',
      vehicleBrandLabel: 'Brand',
      vehicleBrandPlaceholder: 'e.g. BYD',
      vehicleModelLabel: 'Model',
      vehicleModelPlaceholder: 'e.g. Atto 3',
      ebarimtTitle: 'E-Barimt easy registration',
      ebarimtHint: 'Save your 8 or 9-digit E-Barimt customer code once and every personal receipt for your charging is registered to your E-Barimt account automatically. No QR to scan.',
      ebarimtCustomerNoLabel: 'E-Barimt customer code (8-9 digits)',
      ebarimtCustomerNoPlaceholder: 'e.g. 12345678',
      saveButton: 'Save changes',
      savedLabel: 'Saved.',
    },

    pin: {
      title: 'PIN code',
      signOutHint: 'Changing your PIN signs out every other device that is still using this account.',
      noPinYet: 'This account has no PIN yet. Set one to sign in with your phone number.',
      currentLabel: 'Current PIN',
      currentBody: 'Enter your current PIN to confirm it’s you.',
      newLabel: 'New PIN',
      newBody: 'The new 4-digit PIN you’ll sign in with.',
      confirmLabel: 'Confirm new PIN',
      confirmBody: 'Enter the new PIN once more.',
      again: 'Change it again',
      submitButton: 'Change PIN',
      setButton: 'Set PIN',
      changed: 'Your PIN has been changed. Other devices are now signed out.',
      failed: 'Could not change your PIN. Please try again.',
    },

    chargeTag: {
      title: 'Your charge card',
      body: 'This is how a charger recognises you. It is created with your account and works at every station on the network.',
      pending: 'Being issued — refresh in a moment.',
      copy: 'Copy',
      copied: 'Copied',
      oneAtATime: 'One charge at a time.',
      allStations: 'Works at every station.',
      noAction: 'Nothing to set up — it is ready to use.',
    },

    verification: {
      emailConfirmed:
        '{email} is confirmed. We use it for charging receipts and account notices.',
      emailPending:
        'Confirm {email} so we can send charging receipts and account notices. The link we email is valid for 24 hours.',
      emailMissing:
        'No email on this account. Add one on the Overview tab to get charging receipts by email.',
      resendEmail: 'Resend verification email',
      emailSendFailed: 'Could not send the verification email. Please try again.',
      verificationToken: 'Verification token',
      verificationCode: 'Verification code',
      devCaveat: 'Development mode — shown here because message delivery is not configured.',
      phoneTitle: 'Phone number',
      phoneConfirmed:
        '{phone} is confirmed, so we can text you about a charge that needs attention. To use a different number, change it on the Overview tab and verify it here.',
      phonePending:
        'Verify a mobile number so we can text you about a charge that needs attention, and so you can reset your PIN by SMS.',
      phoneHint: 'Enter a different number here to verify that one instead.',
      sendCode: 'Send code',
      sendNewCode: 'Send a new code',
      codeSendFailed: 'Could not send the code. Please try again.',
      codeLabel: '6-digit code',
      codeSentTo: 'Sent to {destination}. It expires in 10 minutes.',
      codeWrong: 'That code did not work. Please try again.',
      phoneVerified: 'Your mobile number is verified.',
      networkError: 'Could not reach the server. Please check your connection and try again.',
    },

    sessions: {
      title: 'Charging history',
      unavailable: 'Charging history is unavailable',
      unavailableBody:
        'We could not reach the charging network just now, so your sessions are not shown. Please try again in a few minutes.',
      empty: 'Your charging history appears here once you charge for the first time.',
      count: '{count} sessions',
      filterFrom: 'From',
      filterTo: 'To',
      filterClear: 'Clear',
      filterEmpty: 'No sessions in this date range.',
      filterTitle: 'Filter',
      filterByDate: 'By date',
      filterDays: 'Last {n} days',
      filterCustom: 'Pick dates',
      filterReset: 'Reset',
      filterApply: 'Apply',
      report: {
        title: 'Station report',
        allTime: 'All time',
        close: 'Close',
        totalSpent: 'Total spent',
        balance: 'Wallet balance',
        sessions: 'Charges',
        energy: 'Energy',
        average: 'Average per charge',
        lastCharge: 'Last charge',
        history: 'Charges at this station',
        openStation: 'Open station',
        before: 'Balance before',
        spent: 'Spent',
        after: 'Left',
        refunded: 'Refunded to wallet',
        perKwh: 'Price per kWh',
        noLedger: 'No wallet record for this charge.',
      },
      connector: 'Connector {id}',
      connectorHeader: 'Connector',
      started: 'Started',
      duration: 'Duration',
      durationShort: 'Duration',
      ended: 'Ended',
      balance: 'Balance',
      energy: 'Energy',
      cost: 'Cost',
      energyCost: 'Energy',
      serviceFee: 'Service fee ({percent}%)',
      feeShort: 'Fee {percent}%',
      total: 'Total',
      rightNow: 'Right now',
      station: 'Station',
      status: 'Status',
      inProgress: 'In progress',
      completed: 'Completed',
      rejected: 'Rejected',
      refunded: 'Refunded',
      stop: 'Stop',
      stopping: 'Stopping…',
      stopConfirm: 'Stop this session?',
      stopYes: 'Yes, stop',
      stopFailed: 'Could not stop the session. Please try again.',
      stopAccepted: 'Stop request accepted. The charger is ending the session now.',
      stopReplied: 'The charger replied “{status}”.',
      stopSr: ' session {id}',
      keepCharging: 'Keep charging',
      stopSrAt: ' charging at {station}',
      actions: 'Actions',
      caption: 'Your charging sessions, most recent first',
      stopAnswered:
        'The charger answered “{status}”. If the session keeps running, stop it at the station.',
    },

    ebarimt: {
      metaTitle: 'E-Barimt history',
      title: 'E-Barimt history',
      subtitle: 'VAT receipt records for QPay wallet top-ups and charging sessions',
      empty: 'No e-Barimt has been issued yet.',
      walletTopup: 'Wallet top-up',
      sessionTitle: 'Session #{id} · {station}',
      lotteryLabel: 'Lottery No: {id}',
      refundedLabel: 'Returned',
      b2bLabel: 'Business receipt (TIN: {tin})',
      b2cLabel: 'Individual receipt (B2C)',
      vatLabel: 'VAT: {amount}',
      viewButton: 'View e-Barimt',
      getButton: 'Get e-Barimt',
      unissuedLabel: 'Not issued',
      unissuedDesc: 'No receipt issued yet',
      unavailableTitle: 'Could not load your data',
      unavailableBody: 'We could not load your e-Barimt history. Please try again later.',
    },
  },

  wallet: {
    title: '',
    subtitle: '',
    balance: 'Balance',
    balanceHint: 'Available to spend on charging',
    debt: 'Outstanding amount',
    debtHint: 'A session cost more than your balance. Top up to clear it.',
    frozen: 'This wallet is frozen. Please contact the operator.',
    toppedUp: 'Topped up in total',
    spent: 'Spent in total',
    lowBalance: 'Your balance is below {amount}. Top up before you charge.',
    unavailable: 'The wallet service is not available right now. Please try again shortly.',

    topUp: {
      title: 'Top up',
      chooseAmount: 'Choose an amount',
      customAmount: 'Or enter an amount',
      customPlaceholder: 'e.g. 15000',
      amountLabel: 'Amount (₮)',
      amountRange: 'Between {min} and {max}',
      submit: 'Top up',
      submitting: 'Creating invoice…',
      invalidAmount: 'Enter an amount',
      tooSmall: 'The smallest top-up is {min}',
      tooLarge: 'The largest top-up is {max}',
      disabled: 'Top-ups are temporarily unavailable.',
      payByCard: 'Pay by card',
      payByQr: 'Pay with QPay',
      redirecting: 'Opening the bank page…',
      cardTitle: 'Checking your card payment',
      cardBody: 'Once you pay on the Golomt Bank page, your balance updates here automatically.',
      cardReopen: 'Open the payment page again',
      cardFailed: 'The card payment did not go through. Please try again.',
      saveCard: 'Remember card details (coming soon)',
      saveCardNote: '',
      savedCardsTitle: 'Saved cards',
      payWithSaved: 'Pay {amount} with {card}',
      payingWithSaved: 'Charging your card…',
      confirmSavedTitle: 'Top up with your saved card?',
      confirmSavedBody: '{amount} will be charged to {card}.',
      confirmSavedYes: 'Yes, pay',
      removeCard: 'Remove',
      removeCardTitle: 'Remove this card?',
      removeCardBody: '{card} will no longer be available for one-tap top-ups.',
      removeCardYes: 'Yes, remove',
      chooseAmountFirst: 'Choose an amount first',
      stepAmount: 'Amount',
      stepMethod: 'Pay with',
      otherAmount: 'Other',
      methodSavedHint: 'One tap, no bank page',
      methodCard: 'Card',
      methodQr: 'QPay',
      methodQrHint: 'Scan the QR with Khan, TDB or any bank app',
      methodSocial: 'SocialPay',
      methodSocialHint: 'Pay in the SocialPay app',
      ctaSocial: 'Pay {amount} with SocialPay',
      socialTitle: 'Checking your SocialPay payment',
      socialBody: 'Once you pay in SocialPay, your balance updates here automatically.',
      methodToki: 'Toki',
      methodTokiHint: 'Pay with Toki app',
      ctaToki: 'Pay {amount} with Toki',
      tokiTitle: 'Checking your Toki payment',
      tokiBody: 'Once you pay in Toki, your balance updates here automatically.',
      newCard: 'New card',
      ctaSaved: 'Pay {amount} with {card}',
      ctaCard: 'Pay {amount} by card',
      ctaQr: 'Get QPay QR · {amount}',
    },

    invoice: {
      title: 'Scan to pay',
      amount: 'Amount to pay',
      instruction: 'Scan the QR with your banking app, or pick your bank below.',
      openBank: 'Open banking app',
      waiting: 'Waiting for payment…',
      checkNow: 'I have paid',
      checking: 'Checking…',
      paid: '{amount} has been added to your wallet.',
      newBalance: 'New balance: {balance}',
      expired: 'This invoice has expired. Please start again.',
      canceled: 'This invoice was canceled.',
      failed: 'The invoice could not be created. Please try again.',
      notPaidYet: 'No payment has arrived yet. Try again in a moment.',
      startOver: 'Top up a different amount',
      expiresAt: 'Valid until {time}',
      qrAlt: 'QPay payment QR code',
    },

    history: {
      title: 'Recent charges',
      empty: 'No wallet activity yet.',
      showAll: 'Show all ({count})',
      showLess: 'Show less',
      viewAll: 'See all',
      type: {
        TOPUP: 'Wallet top-up',
        CHARGE: 'Charging',
        REFUND: 'Refund',
        ADJUSTMENT: 'Adjustment',
        BONUS: 'Bonus',
      },
      balanceAfter: 'Balance: {balance}',
    },
  },

  home: {
    map: {
      title: 'Live map',
      subtitle: 'Plug status across the network, as it changes',
      filterLabel: 'Filters',
      fewerFilters: 'Fewer',
      groupPower: 'Power',
      groupCurrent: 'Current',
      groupConnector: 'Connector',
      groupStatus: 'Status',
      groupPrice: 'Price',
      optionAny: 'Any',
      currentDc: 'DC fast',
      currentAc: 'AC',
      powerAtLeast: '{power}+',
      priceUpTo: 'Max {price}',
      clearAll: 'Clear',
      clearAllHint: 'Reset every filter',
      clearFilter: 'Clear {name}',
      count: '{count} stations',
      showList: 'List · {count}',
      hideList: 'Hide list',
      noResults: 'No station matches these filters.',
      listCapped: 'Showing {shown} of {total}',
      seeAllList: 'Open the full finder',
      locate: 'Near me',
      locating: 'Locating…',
      resetView: 'Fit every station',
      directions: 'Directions',
      routeLoading: 'Finding the route…',
      routeFailed: 'Could not find a route. Try again in a moment.',
      routeNeedsLocation: 'Share your location to get directions.',
      routeArrival: 'Arrival',
      routeMinutes: 'min',
      routeKm: 'km',
      routeTrafficDelay: '+{min} min from traffic',
      routeNoTraffic: 'No live traffic for this route',
      routeOpenGoogle: 'Open in Google Maps',
      routeEnd: 'End route',
      clusterAria: '{count} stations in this area',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      searchPlaceholder: 'Search stations',
      clearSearch: 'Clear search',
      groupCar: 'My car',
      carHint: 'Pick your car’s charging ports. Ports can differ between market versions of the same model, so check yours.',
      carMatch: 'Fits your car',
      carUnverified: 'Ports not listed — check at the station',
      favorites: 'Favourites',
      addFavorite: 'Save to favourites',
      removeFavorite: 'Remove from favourites',
      favoriteSaved: 'Saved to favourites · kept in this browser',
      favoriteRemoved: 'Removed from favourites',
      nearestSelected: 'Selected the nearest station that matches your filters',
      distanceUpdated: 'Distances updated · straight-line estimate',
      inArea: '{count} stations in this area',
      ofTotal: '{total} match your filters',
      freshLive: 'Updated in real time',
      freshHour: 'Updated in the last hour',
      freshStale: 'May be out of date',
      freshUnknown: 'Update time not reported',
    },
    title: 'Charge seamlessly on every journey.',
    subtitle:
      'Check live plug availability, charging speed, clear pricing, and directions for every station across our network.',
    scrollDown: 'Scroll down',
    noStations: 'No charging stations are currently online. Please try again shortly.',
    featuresTitle: 'Smart & Reliable EV Charging',
    feature1Title: 'Live Availability',
    feature1Body: 'Check plug availability and power status in real-time before you arrive.',
    feature2Title: 'Ultra-Fast Charging',
    feature2Body: 'High-power DC fast chargers to get your vehicle back on the road in minutes.',
    feature3Title: 'Instant QPay Wallet',
    feature3Body: 'Top up your account balance in seconds and pay automatically per session.',
    feature4Title: 'Transparent Pricing',
    feature4Body: 'Clear per-kWh rates with zero hidden fees or unexpected charges.',
    howItWorks: 'How to charge in 3 steps',
    step1Title: '1. Find a Station',
    step1Body:
      'Search by location or address to see available stations and live connector availability.',
    step2Title: '2. Plug & Connect',
    step2Body:
      'Tap your RFID charge tag or start the charging session directly from your mobile phone.',
    step3Title: '3. Track & Pay',
    step3Body:
      'Monitor energy delivered, charging speed, and cost live, then pay instantly via your wallet balance.',
    ctaTitle: 'Ready for a smarter EV journey?',
    ctaBody:
      'Create your free account to link RFID charge tags, top up your wallet, and track every session receipt in one place.',
  },

  errors: {
    loading: 'Loading',
    networkUnreachable:
      'The charging network is not reachable right now. Please try again shortly.',
    stationsFailed: 'Stations could not be loaded',
    notFoundTitle: 'We could not find that page',
    notFoundCode: 'Error 404',
    notFoundBody:
      'The link may be out of date, or the charge point it pointed at is no longer published.',
    goHome: 'Go to the home page',
    stillStuck: 'Still stuck?',
    readHelp: 'Read the help page',
    errorTitle: 'Something went wrong',
    errorBody:
      'This page could not be loaded. The charging network may be busy or temporarily unreachable.',
    reference: 'Reference {digest} — quote this if you contact support.',
    helpContact: 'Help and contact details',
  },

  stations: {
    title: 'Find a charger',
    subtitle:
      'Live plug availability across the network. Filter by connector and power, or sort by how far away each station is.',
    metaDescription:
      'Search the charging network by name, connector and power, and see which plugs are free right now.',
    searchLabel: 'Search',
    searchPlaceholder: 'Name, address or tag',
    quickPlaceholder: 'Search by place, address or network',
    statusLabel: 'Status',
    anyStatus: 'Any status',
    connectorLabel: 'Connector',
    anyConnector: 'Any connector',
    minPowerLabel: 'Minimum power',
    anyPower: 'Any power',
    resultView: 'Result view',
    list: 'List',
    map: 'Map',
    updating: 'Updating results',
    noMatchTitle: 'No stations match this search',
    noMatchFiltered:
      'Try a wider power range, a different connector, or clear the filters to see the whole network.',
    useMyLocation: 'Use my location',
    locating: 'Finding you…',
    geoDenied: 'We can’t see your location. Tap the lock icon next to the address bar, allow Location, then try again — or type a station name above.',
    geoTimeout: 'Finding your location is taking too long. Try again, or type a station name above.',
    geoFailed: 'We couldn’t find your location. Check that location (GPS) is on, or type a station name above.',
    geoUnsupported: 'This browser can’t share your location. Type a station name above instead.',
    addressMissing: 'Address not published',
    free: '{available}/{total} free',
    maxPower: 'Max power',
    price: 'Price',
    connectorsTitle: 'Connectors',
    chargePoint: 'Charge point',
    unreachableTitle: 'This station cannot be reached',
    backToAll: 'Back to all chargers',
    directions: 'Directions',
    noConnectors: 'This charge point has not reported any connectors yet.',
    scannedConnector: 'The connector you scanned',
    inUseByOther: 'In use',
    connectorN: 'Connector {id}: ',
    plugTypeMissing: 'Plug type not published',
    upToPower: '{power}',
    powerMissing: 'Power rating not published',
    outOfService: 'Taken out of service',
    nowPower: 'Now {power}',
    battery: 'Battery {percent}%',
    nearMe: 'Near me',
    stopSortingByDistance: 'Stop sorting by distance',
    clearFilters: 'Clear filters',
    countStations: '{count} stations',
    nearestFirst: ', nearest first',
    powerOrMore: '{power} or more',
    searchAria: 'Search for a charging station',
    findChargers: 'Find chargers',
    allChargers: '← All chargers',
    perKwh: 'Unit kW - {price}',
    feeIncluded: 'Includes {percent}% service fee',
    unreachableBody:
      'The charging network did not answer for this charge point. It may be offline, or the network may be busy.',
    mapAria: 'Map of charging stations',
    viewStation: 'View station',
  },

  flow: {
    title: 'Charging',
    // --- the four steps a driver acts on ---
    stepSignIn: 'Sign in',
    stepConnector: 'Pick a connector',
    stepPlug: 'Plug in',
    stepCharge: 'Charge',
    signInBody: 'Charging is paid from your wallet, so sign in first.',
    tagPendingBody:
      'Your account is still being set up for charging. Refresh in a minute, or contact support if this persists.',
    tagPendingCta: 'Open my account',
    connectorBody: 'Tap a free connector that fits your car.',
    scannedUnavailable: 'The connector you scanned is not free right now. Pick another one.',
    scannedInUseTitle: 'Connector {id} is in use',
    scannedInUseBody: 'Someone else is using the connector you scanned. Scan the QR code on one of the free connectors below.',
    freeToScanTitle: 'Free connectors',
    noneFreeToScan: 'No other connector is free right now. Please wait a moment.',
    checkingConnector: 'Checking the connector…',
    plugBody: 'Plug the cable into your car, then confirm.',
    startBody: 'Ready to charge. The station has the final say and may decline.',
    changeConnector: 'Choose another connector',
    // --- what happens on its own after Start ---
    waitingTitle: 'Waiting for the station to respond…',
    waitingBody: 'The station is locking the cable.',
    chargingTitle: 'Charging',
    chargingBody: 'You can leave this page — the session keeps running.',
    stoppingTitle: 'Stopping…',
    stoppingBody: 'The station is finishing the session and releasing the cable.',
    doneTitle: 'Finished',
    doneBody: 'The cost has been taken from your wallet.',
    plugErrorTitle: 'Charging did not start',
    plugErrorBody:
      'The station could not confirm the connection with your car. Unplug the gun, plug it in fully again and start charging.',
    // --- states and actions ---
    startNow: 'Start charging',
    starting: 'Asking the station…',
    stopNow: 'Stop charging',
    stopping: 'Stopping…',
    liveEnergy: 'Delivered',
    livePower: 'Power now',
    liveBattery: 'Battery',
    toFullMinutes: '≈ {minutes} min to full',
    toFullHours: '≈ {hours} h {minutes} min to full',
    toFullDone: 'Finishing up',
    leftMinutes: '≈ {minutes} min left',
    leftHours: '≈ {hours} h {minutes} min left',
    liveCost: 'Cost so far',
    liveElapsed: 'Elapsed',
    connectorBusy: 'Every plug here is in use right now.',
    stationOffline: 'This station is not connected, so charging cannot start right now.',
    lastSeenHint: 'Last connected {time}',
    localOnlyTitle: 'Start at the station itself',
    localOnlyBody:
      'This network starts sessions on the unit. Hold your charge tag against the reader and plug in — this page then follows along.',
    plugConfirm: 'Confirm',
    qrRequiredTitle: 'Scan the QR code',
    tariff: {
      yours: 'Your rate right now',
      free: 'Free · internal user',
      station: 'Station tariff',
      now: 'now',
      otherHours: 'Other hours',
    },
    plugNotDetected:
      "The station hasn't detected the plug. Push it fully into the car until it clicks, wait 5 seconds and try again.",
    stopButton: 'Stop',
    confirmStartTitle: 'Start charging?',
    confirmStartBody: 'Charging will start on {connector}.',
    confirmStartYes: 'Yes, start',
    stepOf: 'Step {n} of {total}',
    nextUp: 'Next: {step}',
    allStepsDone: 'All steps done',
    nudgeSignIn: 'Enter your phone number to sign in',
    nudgeConnector: 'Scan the QR code on your connector',
    nudgeCharge: 'Plugged in? Tap here to start',
    nudgeStartYes: 'Tap here to start charging',
    nextStepHint: 'Do this now',
    plugStep1: 'Take the connector off the charger.',
    plugStep2: 'Push it into your car until it clicks.',
    plugStep3: 'Tap «Confirm» below.',
    ebarimtTitle: 'E-Barimt receipt',
    ebarimtPersonal: 'Personal',
    ebarimtOrg: 'Company',
    ebarimtOrgLabel: 'Company register number',
    ebarimtOrgPlaceholder: 'e.g. 1234567',
    ebarimtOrgChecking: 'Checking…',
    ebarimtOrgInvalid: 'Company not found. Check the number.',
    ebarimtAutoNote: 'Issued automatically for the charged amount when charging ends.',
    ebarimtPending: 'Issuing e-Barimt…',
    ebarimtFailed: 'The e-Barimt could not be issued automatically. Tap «Get e-Barimt».',
    confirmStopTitle: 'Stop this charging session?',
    confirmStopBody: 'The station will finish the session and release the cable.',
    confirmStopYes: 'Yes, stop it',
    confirmKeep: 'Keep charging',
    confirmCancel: 'Cancel',
    refreshFailed: 'Live updates paused — reconnecting…',
    viewReceipt: 'See this session',
    unlockNow: 'Release the cable',
    unlockFailed: 'The cable could not be released. Try the button on the unit.',
    unlockRejected: 'The charge point replied “{status}”. Try releasing it at the unit.',
    startAnother: 'Charge again',
    gunsTitle: 'Connectors',
    ebarimtIssued: 'E-Barimt issued',
    ebarimtGet: 'Get e-Barimt',
  },

  start: {
    couldNotStartTitle: 'Failed',
    requestFailed: 'The request could not be sent',
    signInCta: 'Sign in to start',
    connectorOption: 'Connector {id}',
    rejectedBody: 'The charge point replied “{status}”. Try another connector, or start the session at the unit.',
  },


  auth: {
    checkFields: 'Please check the highlighted fields',
    networkError: 'We could not reach the server. Check your connection and try again.',
    loadingForm: 'Loading the form',
    phoneLabel: 'Phone number',
    phonePlaceholder: '9911 2233',
    phoneHint: 'We’ll send a verification code to this number.',
    pinLabel: 'PIN',
    pinHint: 'Enter your 4-digit PIN',
    newPinLabel: 'PIN',
    confirmPinLabel: 'Confirm PIN',
    pinMismatch: 'The PINs do not match. Try again.',
    codeLabel: '6-digit code',
    codeInvalid: 'Enter the 6-digit code',
    codeSentTo: 'Enter the 6-digit code sent to {destination}. It’s valid for 10 minutes.',
    resendCode: 'Resend code',
    resendIn: 'Resend code in {seconds}s',
    changeNumber: 'Change number',
    stepOf: 'Step {step} of 3',
    continue: 'Continue',
    verifyCode: 'Verify',
    visualSlide1Title: 'Smart, simple control',
    visualSlide1Body: 'Every action you take counts.',
    visualSlide2Title: 'Find a charger near you',
    visualSlide2Body: 'One tap and you are charging.',
    visualSlide3Title: 'Every way to pay',
    visualSlide3Body: 'Options that fit what you need.',
    visualCharging: 'Charging',
    devHelper: 'Development helper',
    devHintBody:
      'Mail and SMS delivery are not configured yet, so the secret is shown here instead of being sent. This panel disappears once EMAIL_PROVIDER and SMS_PROVIDER are configured, and it never renders in production.',
    yourCodeIs: 'Your code is',

    login: {
      metaTitle: 'Sign in',
      metaDescription:
        'Sign in to your charging account to start sessions and see your history.',
      title: 'Sign in',
      subtitle: 'Enter your phone number and PIN to continue.',
      helpCenter: 'Help center',
      failed: 'We could not sign you in.',
      forgotPin: 'Forgot your PIN?',
      submit: 'Sign in',
      createAccount: 'Create an account',
    },

    register: {
      metaTitle: 'Create account',
      metaDescription:
        'Create a charging account to start sessions and keep your receipts in one place.',
      title: 'Create your account',
      subtitle: 'Create your account in a few quick steps.',
      failed: 'We could not create your account.',
      phoneTitle: 'Mobile number',
      codeTitle: 'Verification code',
      pinTitle: 'Create your PIN',
      pinBody: 'Choose a 4-digit PIN to sign in with.',
      submit: 'Create account',
      agreePrefix: 'I accept the ',
      termsLink: 'Terms',
      agreeMiddle: ' and ',
      privacyLink: 'Privacy Policy',
      agreeSuffix: '',
      mustAccept: 'Agree to the terms to continue',
    },

    forgot: {
      metaTitle: 'Forgot PIN',
      metaDescription: 'Get a code by SMS and choose a new 4-digit PIN.',
      title: 'Reset your PIN',
      subtitle: 'We’ll send a verification code to your registered number.',
      failed: 'We could not reset your PIN.',
      phoneTitle: 'Mobile number',
      codeTitle: 'Verification code',
      pinTitle: 'New PIN',
      pinBody: 'You’ll be signed out on your other devices.',
      submit: 'Save PIN',
      backToSignIn: 'Back to sign in',
    },

    verify: {
      metaTitle: 'Confirm your email',
      metaDescription: 'Confirm the email address on your charging account.',
      title: 'Confirm your email',
      subtitle: 'This only takes a moment — you do not need to do anything else.',
      confirming: 'Confirming your email address…',
      missingToken:
        'This link is missing its confirmation token. Open the link from the email again.',
      invalidToken: 'This confirmation link is no longer valid. It may have expired already.',
      confirmed: 'Email confirmed',
      failedTitle: 'We could not confirm this link',
      signInFirst: 'We can only send a new link to a signed-in account. Sign in first, then ask again.',
      resendFailed: 'We could not send a new link just now. Try again shortly.',
      resent: 'A new confirmation link is on its way.',
      resentTo: 'A new confirmation link is on its way to {destination}. It is valid for 24 hours.',
      retryShortly: 'We could not reach the server. Try again shortly.',
      resend: 'Send a new link',
      confirmedBody:
        'Thanks — your address is verified, so charging receipts and account notices can reach you.',
      goToAccount: 'Go to your account',
      needSomethingElse: 'Need something else?',
    },
  },

  pricing: {
    metaTitle: 'Pricing',
    metaDescription:
      'Charging is billed per kilowatt-hour. Each charge point has its own tariff, set by the operator and shown before you plug in.',
    title: 'Pricing',
    intro:
      'Charging is billed per kilowatt-hour (kWh). Each charging point has its own tariff.',
    howTitle: 'How a charge is priced',
    energyTitle: 'Energy, not time',
    energyBody:
      'The charge point meters how much energy your car actually accepted. The cost of a session is that figure multiplied by the tariff of the charge point.',
    perPointTitle: 'The tariff is per charge point',
    perPointBody:
      'Operators set it individually, so a fast roadside charger and a slow one in a car park will not cost the same. A charge point with no tariff configured shows a dash instead of a price.',
    recordedTitle: 'Paid from your wallet',
    recordedBody:
      'Top your wallet up with QPay, and the cost of each completed session is taken from that balance automatically. Every charge is listed in your wallet history.',
    notesTitle: 'Worth knowing',
    note1:
      'There are no subscriptions or memberships. You only pay for the energy you actually take.',
    note2:
      'Money is only ever taken by QPay, in your own banking app. This site never sees your card details.',
    note3:
      'Parking charges, if the site owner levies any, are separate from the charging tariff and are not shown here.',
    currentTitle: 'Current tariffs',
    pricedCount: '{priced} of {total} charge points publish a price per kilowatt-hour.',
    noneCount: 'Prices are published by each operator as they configure their charge points.',
    failedTitle: 'Tariffs unavailable',
    failedBody:
      'We could not reach the charging network to read current prices. Please try again in a few minutes.',
    emptyBody: 'No charge points are published yet, so there is nothing to price.',
    caption: 'Charge points with their price per kilowatt-hour and maximum power',
    colChargePoint: 'Charge point',
    colPlugs: 'Plugs',
    colAvailable: 'Available',
    colMaxPower: 'Max power',
    colPrice: 'Unit price',
    footnote:
      'Prices are read from the charging network each time this page loads. An operator can change a tariff at any time; the figure shown on the station page immediately before you start is the one that applies.',
  },

  help: {
    metaTitle: 'Help',
    metaDescription:
      'Answers to the common questions about finding a charger, plug types, charge tags, the wallet, PINs and offline stations.',
    title: 'Help',
    intro:
      'The questions drivers ask most often about {brand}. If your answer is not here, the contact details are at the bottom of the page.',
    faqTitle: 'Common questions',

    q1: 'How do I find a charger?',
    a1: 'Open “Find a charger”. You get every charge point on the network with its live plug status. Search by name or address, or filter by plug type, minimum power and whether a plug is free right now. If you allow the browser to share your location, the list is sorted by distance. Opening a station gives you its address, tariff, each individual plug and a link to directions.',
    q2: 'What does the status on a station mean?',
    a2: '“Available now” means at least one plug is free and working. “All plugs in use” means the charge point is online but every plug is occupied, reserved or out of order. “Offline” means the charge point is not currently talking to the network. Individual plugs also report their own state, such as Preparing, Charging or Out of order.',
    q3: 'What is a charge tag, and why should I link one?',
    a3: 'A charge tag is the RFID card or fob you hold against the reader to authorise a charge. Add its identifier under “My account” and your charging history appears here — energy delivered, duration and cost per session. A linked tag also spends from your wallet balance. You can link more than one tag, and remove one at any time.',
    q4: 'How does the wallet work?',
    a4: 'Top your wallet up with QPay — pick one of the preset amounts or type your own — and scan the QR with your banking app. The balance updates as soon as QPay confirms the payment. When a charging session ends, its cost is taken from that balance automatically and listed in your wallet history. This site never sees your card details; the payment happens entirely inside your banking app.',
    q5: 'How do I reset my PIN?',
    a5: 'Tap “Forgot your PIN?” on the sign-in page and enter the phone number on your account. We text a six-digit code that is valid for 10 minutes; enter it, then choose a new 4-digit PIN. Resetting your PIN signs you out everywhere else. After five wrong PINs in a row the account locks for 15 minutes, and after ten only a reset unlocks it.',
    q6: 'Why does a station show as offline?',
    a6: 'Charge points check in with the network regularly. When those check-ins stop — a dropped mobile signal, a site power cut, or maintenance — the network can no longer tell what the plugs are doing, so the station is marked offline. An offline charge point often still works locally with an RFID card, so it can be worth trying if you are already there. The session is reported once the charge point reconnects.',
    q7: 'Can I start a charge from this app?',
    a7: 'Only where the operator has switched remote start on and you have a linked charge tag that the network recognises. When it is available you will see a start button on the station page once you are signed in; otherwise use your card at the charge point as usual.',
    q8: 'My session is missing from my history',
    a8: 'Sessions are matched to you by charge tag, so check that the tag you used is linked under “My account” — the identifier has to match exactly, including case. A session started while the charge point was offline only appears once that charge point reconnects and uploads it.',

    plugsTitle: 'Plug types',
    plugsIntro:
      'Your car accepts one or two of these. Check the plug type on a station page before you travel to it — a fast charger with the wrong socket is no use.',
    plug1: 'Type 2 (Mennekes)',
    plug1Body:
      'The standard AC plug in Europe and the default socket on most public AC posts. Usually 7 kW to 22 kW — good for a long stay, not for a quick top-up.',
    plug2: 'CCS2 (Combo 2)',
    plug2Body:
      'A Type 2 plug with two extra DC pins below it. The common DC fast standard, typically 50 kW and upwards, with the cable attached to the charge point.',
    plug3: 'CHAdeMO',
    plug3Body:
      'The older Japanese DC fast standard, still used by the Nissan Leaf and several imported models. Normally up to 50–100 kW.',
    plug4: 'GB/T',
    plug4Body:
      'The Chinese DC fast standard, fitted to many vehicles imported from China. Physically incompatible with CCS2 and CHAdeMO.',
    plug5: 'Type 1 (J1772)',
    plug5Body:
      'A single-phase AC plug found on older Japanese and North American cars. AC only, so charging is slower.',
    plug6: 'Schuko',
    plug6Body:
      'An ordinary domestic socket. A last resort at roughly 2–3 kW; useful overnight, not for a stop on a journey.',

    contactTitle: 'Contact',
    contactBody:
      'For a fault at a charge point — a plug that will not release, a damaged cable, a screen that is dark — quote the charge point name shown on this site and the identifier printed on the unit itself.',
    contactPlaceholderBody:
      'To reach the operator, use the telephone number or email printed on the charge point.',

    safetyTitle: 'Safety at a charge point',
    safety1: 'Do not use a cable or plug that is cracked, burnt or wet inside.',
    safety2: 'Stop the session before unplugging; do not pull a cable under load.',
    safety3: 'Keep the cable off walkways so nobody trips over it.',
    safety4: 'In an emergency press the stop button on the unit and call the operator.',

    moreTitle: 'More',
    howPricingWorks: 'How pricing works',
  },

  assistant: {
    label: 'Eplug assistant',
    greeting: "Hi! Ask me anything about charging, your wallet, e-Barimt or stations.",
    placeholder: 'Type a question…',
    send: 'Send',
    thinking: 'Thinking…',
    error: 'Could not reach the assistant. Please try again.',
    signInHint: 'Sign in to ask about your own wallet or charging history.',
    newChat: 'New chat',
    close: 'Close assistant',
    open: 'Open assistant',
  },

  guide: {
    skip: 'Skip',
    next: 'Next →',
    done: 'Got it ✓',
    close: 'Close the guide',
    dontShowAgain: "Don't show again",
    menuItem: 'Guide',
    replay: 'Show the intro again',
    steps: {
      accountNav: {
        tag: 'Account',
        title: 'Your account dashboard',
        description:
          'Your profile, wallet, charging history and e-Barimt receipts are all one tap away in this menu.',
      },
      wallet: {
        tag: 'Wallet',
        title: 'Top up your wallet',
        description:
          'Charging is prepaid. Top up with QPay here, then keep an eye on your balance and every transaction.',
      },
      sessions: {
        tag: 'History',
        title: 'Charging history',
        description:
          'Every charge with its energy, cost and time. A charge in progress shows up here too.',
      },
      chargeTag: {
        tag: 'Charge',
        title: 'Scan the QR to charge',
        description:
          'Scan the QR sticker on a charger with your phone camera to open that plug and start. This is your charge code — support may ask for it.',
      },
      map: {
        tag: 'Stations',
        title: 'Find a charger nearby',
        description:
          'The map on the home page shows every station with free plugs, power and price, updated live.',
      },
      menu: {
        tag: 'Menu',
        title: 'Your menu',
        description:
          'Open your account, replay this guide or sign out from here. Happy charging!',
      },
    },
  },

  notifications: {
    label: 'Notifications',
    markAllRead: 'Mark all read',
    clear: 'Clear',
    clearConfirm: 'Delete all?',
    clearYes: 'Yes',
    clearNo: 'Cancel',
    empty: 'No notifications yet.',
    sessionStarted: 'Charging started',
    sessionStartedBody: '{station} · charging is under way',
    sessionFinished: 'Charging finished',
    unknownStation: 'Charging station',
  },

  download: {
    metaTitle: 'Get the app',
    metaDescription:
      'Download the Eplug app for iOS or Android, or open the charging network in your browser.',
    title: 'Get the Eplug app',
    subtitle: 'Point your phone camera at a code — no app needed to scan it.',
    getApp: 'Download',
    heroBadge: 'Eplug · EV charging app',
    heroTitleStart: 'Charge your EV',
    heroTitleHighlight: 'fast and simple',
    heroTitleEnd: 'with Eplug',
    heroSubtitle: 'Find a station, pay by QR or your wallet, and start charging in one tap.',
    heroCtaPrimary: 'Download the app',
    heroCtaSecondary: 'Find a station',
    heroStatStations: 'stations',
    heroStatConnectors: 'connectors',
    ios: {
      name: 'iOS',
      store: 'App Store',
      note: 'Requires iOS 13 or later.',
    },
    android: {
      name: 'Android',
      store: 'Google Play',
      note: 'Requires Android 7.0 or later.',
    },
    web: {
      name: 'Web',
      goToHomepage: 'Charge directly',
      note: 'No app needed — find a charger and start direct pay & charge from any browser.',
    },
    guide: {
      title: 'How it works',
      subtitle: 'From installing the app to your tax receipt — the whole journey.',
      s1Title: 'Get the app',
      s1Body:
        'Scan a code above to install from the App Store or Google Play. You can also use the website without installing anything.',
      s2Title: 'Create an account',
      s2Body:
        'Enter your phone number, confirm the six-digit code we text you, then choose a 4-digit PIN.',
      s3Title: 'Top up your wallet',
      s3Body:
        'Pay into your wallet with QPay. Charging is billed from this balance, so top up before you set off.',
      s4Title: 'Link your charge tag',
      s4Body:
        'Add the number printed on your RFID card. That is what the station recognises you by.',
      s5Title: 'Find a station',
      s5Body:
        'The map shows every station with live plug availability, power and price per kWh.',
      s6Title: 'Plug in',
      s6Body:
        'Connect the cable to your car first. The station will not lock the cable otherwise.',
      s7Title: 'Start charging',
      s7Body:
        'Start it from the app, or hold your tag against the reader on the unit. The station has the final say and may decline.',
      s8Title: 'Stop and pay',
      s8Body:
        'Stop from the app or unplug. The cost is taken from your wallet automatically when the session closes.',
      s9Title: 'Get your receipt',
      s9Body:
        'Issue an e-Barimt tax receipt for any finished session from your charging history.',
    },
  },

  terms: {
    metaTitle: 'Terms of service (draft)',
    metaDescription:
      'Draft terms of service for the charging app. To be replaced by the operator’s own legal text before launch.',
    draftTitle: 'Draft — not yet legally binding',
    draftBody:
      'This is placeholder text written to give the app a complete set of pages. It must be replaced by the operator’s own terms of service, reviewed by a lawyer, before the service is opened to the public.',
    title: 'Terms of service',
    intro: 'The rules for using the {brand} website and the charging network it describes.',
    seeAlsoPrefix: 'See also the',
    privacyLink: 'privacy notice',
    seeAlsoSuffix: ', which explains what this app stores about you.',

    s1: 'About this service',
    s1a:
      '{brand} is a website that shows the charge points of a charging network, their live availability and their tariffs, and lets a driver keep an account so that charging sessions can be listed in one place. The charge points themselves are owned and run by the network operator.',
    s1b:
      'Using this site does not create a charging contract on its own. What you owe for a charge, and to whom, is governed by the arrangement you have with the operator.',

    s2: 'Your account',
    s2a:
      'You sign in with your mobile number, confirmed by a one-time SMS code, and a 4-digit PIN you choose. Keep your PIN to yourself; anyone who has it and your number can see your charging history and spend your wallet balance. Tell the operator promptly if you think someone else has access.',
    s2b:
      'One account is for one person. You may link the identifiers of charge tags that belong to you. Do not link a tag that is not yours: doing so would expose another driver’s sessions to you and may be treated as misuse.',

    s3: 'Using a charge point',
    s3a:
      'Follow the instructions displayed on the unit and any site rules where it stands. Do not use equipment that appears damaged. Do not attempt to open, modify or interfere with a charge point, and do not obstruct a charging bay when you are not charging.',
    s3b:
      'You are responsible for your vehicle and its charging equipment, and for whether a particular plug and power level are suitable for it.',

    s4: 'Availability and accuracy',
    s4a:
      'Availability, plug status and tariffs are shown as the charging network last reported them. A charge point that has lost contact with the network is marked offline and its plug status is not known. Information may be out of date or incomplete, and a charge point may be occupied or out of service by the time you arrive.',
    s4b:
      'The service is provided as it stands. It may be interrupted for maintenance, and features may change or be withdrawn.',

    s5: 'Prices, wallet and payment',
    s5a:
      'Each charge point has its own price per kilowatt-hour, set by the operator, as described on the pricing page.',
    s5b:
      'A wallet is a prepaid balance held in your name, in Mongolian tugrik (MNT, ₮). It is topped up through QPay in your own banking app, or by bank card or SocialPay on Golomt Bank’s secure payment page; this site never receives or stores your card details. The cost of a completed charging session is deducted from that balance, and every movement is listed in your wallet history.',
    s5c:
      'If a session costs more than the balance available, the shortfall is recorded against the wallet and settled by your next top-up. A wallet balance is not transferable and carries no interest. Refunds are handled by the operator.',

    s6: 'Acceptable use',
    s6a:
      'Do not attempt to gain access to accounts or systems that are not yours, scrape or overload the service, or use it to break the law. Automated access to the site’s interfaces is rate limited and may be blocked.',

    s7: 'Liability',
    s7a:
      '[Placeholder — the operator’s own limitation of liability, warranty and indemnity wording belongs here, drafted to the law that applies to the operator. Nothing in this draft should be relied on as a limitation of liability.]',

    s8: 'Ending your access',
    s8a:
      'You may stop using the service at any time. The operator may suspend an account that is being used in breach of these terms or in a way that endangers people or equipment. Ask the operator about any remaining wallet balance before you close an account.',

    s9: 'Changes to these terms',
    s9a:
      'These terms may change. The version published on this page is the one that applies. Where a change materially affects you, the operator should tell you before it takes effect.',

    s10: 'Governing law and contact',
    s10a:
      '[Placeholder — the operator must state the governing law, the competent courts, the legal entity behind the service, its registered address and a contact address for legal notices.]',
  },

  privacy: {
    metaTitle: 'Privacy notice (draft)',
    metaDescription:
      'Draft privacy notice listing exactly what this charging app stores about a driver. To be replaced by the operator’s own text before launch.',
    draftTitle: 'Draft — not yet a legal notice',
    draftBody:
      'This is placeholder text written so the app has a complete set of pages. It describes accurately what the software stores, but it must be replaced by the operator’s own privacy notice, reviewed by a lawyer, before the service is opened to the public.',
    title: 'Privacy notice',
    intro: 'What {brand} stores about you, why, and what you can do about it.',
    storedTitle: 'What is stored',
    seeAlsoPrefix: 'See also the',
    termsLink: 'terms of service',

    itemName: 'Name (optional)',
    itemNameBody: 'Only if you add one on your account page. Used to address you in the interface.',
    itemEmail: 'Email address (optional)',
    itemEmailBody:
      'Only if you add one. Used to send charging receipts and the link that confirms the address. Stored in lower case.',
    itemPhone: 'Phone number',
    itemPhoneBody:
      'Your sign-in identifier. Stored in international format so it can be matched reliably, and used to send a six-digit code when you sign up, verify the number or reset your PIN.',
    itemPassword: 'PIN hash',
    itemPasswordBody:
      'Your PIN is never stored. What is kept is a bcrypt hash of it, from which the PIN cannot be recovered, and a count of recent wrong attempts used to lock the account against guessing.',
    itemTags: 'Linked charge tag identifiers',
    itemTagsBody:
      'The identifiers of the RFID cards or fobs you have linked to the account. They are what lets the app find the charging sessions that belong to you, and what ties a charge to your wallet.',
    itemState: 'Account state',
    itemStateBody:
      'Whether your email and phone have been verified, your language preference, whether the account is active, when it was created and when you last signed in.',
    itemTokens: 'Verification and reset tokens',
    itemTokensBody:
      'While a reset link or a one-time code is outstanding we store a hash of it, the address it was sent to, its expiry time and how many times it has been tried. The token itself is not kept.',
    itemWallet: 'Wallet balance and ledger',
    itemWalletBody:
      'Your prepaid balance and every movement against it — top-ups, charges, refunds and corrections — with the amount, the time and what it referred to. Held by the charging network, not in this app’s database. No card or bank details are stored anywhere in this system: a top-up is authorised entirely inside your banking app, and QPay tells us only that an invoice was paid.',
    itemSessions: 'Charging session records',
    itemSessionsBody:
      'Start and stop time, charge point, connector, charge tag, energy delivered and cost. These are held by the charging network, not by this app: they are fetched for your linked tags when you open your history and are not copied into this app’s database.',

    s1: 'Why this information is held',
    s1a: 'To let you sign in and to keep your account secure.',
    s1b: 'To send the emails and text messages that the sign-up and reset flows require.',
    s1c: 'To show you the charging sessions recorded against the charge tags you have linked.',
    s1d: 'To hold your prepaid balance and settle the cost of a completed charging session against it.',
    s1e: 'To rate limit sign-in, reset and top-up attempts so accounts cannot be attacked in bulk.',

    s2: 'Where it is stored',
    s2a:
      'Driver accounts live in the operator’s MongoDB database, in collections of their own, separate from the operator’s own staff accounts. In development the app can fall back to a JSON file on the developer’s machine instead; that fallback is disabled in production.',
    s2b:
      'Charging records and wallet balances live in the charging network’s own database. This app reads them over a server-to-server connection; your browser never talks to the charging network directly.',

    s3: 'Cookies',
    s3a:
      'Two cookies are used. A session cookie is set only after you sign in: it holds a signed token, is marked HttpOnly so page scripts cannot read it, is restricted to same-site navigation, and is sent only over HTTPS in production. A second cookie records your language choice; it holds nothing but the language code and is readable by the page.',
    s3b:
      'There are no advertising or analytics cookies on this site. Map tiles are loaded from a third-party tile server, which will see your IP address.',

    s4: 'Who it is shared with',
    s4a:
      'Your charge tag identifiers are sent to the charging network in order to look up your sessions and your balance. Your email address is passed to the mail server the operator has configured, and your phone number to the SMS gateway, purely to deliver the messages you have asked for.',
    s4b:
      'When you top up, the amount and an invoice reference are sent to QPay so it can create the payment. QPay may also receive the phone number or email on your account as the invoice reference.',
    s4c:
      'Nothing is sold, and nothing is shared for advertising. [Placeholder — the operator must name the actual mail and SMS providers used, and any hosting provider, before launch.]',

    s5: 'How long it is kept',
    s5a:
      'Account information is kept while the account exists. SMS codes expire after 10 minutes, the step after a correct code must be finished within 15 minutes, and email verification links expire after 24 hours; expired tokens are no longer usable. Wallet ledger entries are financial records and are kept for as long as the operator’s accounting obligations require. [Placeholder — the operator must state its own retention period for closed accounts and for charging records.]',

    s6: 'Your choices',
    s6a:
      'You can change your name, email address and language, and add or remove charge tags, from your account. A new phone number is confirmed with an SMS code before it replaces the old one. Removing a tag stops its sessions being shown to you; it does not delete the network’s record of them.',
    s6b:
      'Closing an account is not yet self-service in this app — contact the operator to have it done, and to ask about any remaining wallet balance. [Placeholder — the operator must set out the access, correction, deletion and complaint rights that apply in its jurisdiction, and who to contact to exercise them.]',
  },

} as const;

/**
 * Widens the literal types `as const` gives `en` ('Sign in') back to `string`,
 * while keeping the key structure. Without this every translation is a type
 * error, because 'Нэвтрэх' is not assignable to the literal type '"Sign in"'.
 * Missing or misspelled keys in `mn` are still caught.
 */
type Widen<T> = T extends string ? string : { [K in keyof T]: Widen<T[K]> };

export type Dictionary = Widen<typeof en>;

export const mn: Dictionary = {
  common: {
    appTagline: 'Машинаа санаа амар цэнэглээрэй',
    signIn: 'Нэвтрэх',
    signOut: 'Гарах',
    createAccount: 'Бүртгүүлэх',
    myAccount: 'Миний бүртгэл',
    save: 'Хадгалах',
    saving: 'Хадгалж байна…',
    saved: 'Хадгаллаа',
    cancel: 'Цуцлах',
    edit: 'Засах',
    close: 'Хаах',
    back: 'Буцах',
    retry: 'Дахин оролдох',
    loading: 'Ачааллаж байна…',
    search: 'Хайх',
    clear: 'Цэвэрлэх',
    remove: 'Устгах',
    add: 'Нэмэх',
    confirm: 'Баталгаажуулах',
    optional: 'заавал биш',
    required: 'заавал',
    somethingWentWrong: 'Алдаа гарлаа. Дахин оролдоно уу.',
    networkError: 'Сервертэй холбогдож чадсангүй. Холболтоо шалгаад дахин оролдоно уу.',
    toggleNav: 'Цэс нээх',
    toggleTheme: 'Загвар солих',
    language: 'Хэл',
  },

  nav: {
    home: 'Нүүр',
    stations: 'Цэнэглэх станц',
    pricing: 'Үнэ тариф',
    help: 'Тусламж',
    partners: 'Хамтран ажиллах',
    contact: 'Холбоо барих',
    download: 'Апп татах',
  },
  feedback: {
    link: 'Санал хүсэлт',
    title: 'Санал хүсэлт',
    subtitle: 'Санал хүсэлт болон хамтран ажиллах хүсэлт',
    phoneLabel: 'Утасны дугаар',
    phoneRequired: 'Утасны дугаараа оруулна уу.',
    messageLabel: 'Санал хүсэлт',
    messagePlaceholder: 'Юу сайжруулах вэ, ямар асуудал гарсан бэ?',
    messageRequired: 'Санал хүсэлтээ бичнэ үү.',
    send: 'Илгээх',
    sent: 'Санал хүсэлт илгээгдлээ. Баярлалаа!',
    failed: 'Илгээж чадсангүй. Дахин оролдоно уу.',
  },
  headerStatus: {
    online: 'Идэвхтэй',
    offline: 'Идэвхгүй',
  },

  footer: {
    rights: '© {year} Жиркто ХХК. Бүх эрх хуулиар баталгаажсан.',
    terms: 'Үйлчилгээний нөхцөл',
    privacy: 'Нууцлалын бодлого',
    payments: 'Төлбөрийн нөхцөл',
  },

  status: {
    connector: {
      Available: 'Сул байна',
      Preparing: 'Бэлтгэж байна',
      Charging: 'Цэнэглэж байна',
      SuspendedEV: 'Зогссон',
      SuspendedEVSE: 'Станц түр зогсоосон',
      Finishing: 'Дуусгаж байна',
      Reserved: 'Захиалагдсан',
      Unavailable: 'Боломжгүй',
      Faulted: 'Эвдэрсэн',
    },
    availability: {
      available: 'Идэвхтэй',
      busy: 'Завгүй',
      offline: 'Идэвхгүй',
      unknown: 'Төлөв тодорхойгүй',
    },
  },
  account: {
    nav: {
      overview: 'Хувийн мэдээлэл',
      wallet: 'Хэтэвч',
      security: 'Аюулгүй байдал',
      sessions: 'Цэнэглэлтүүд',
      ebarimt: 'И-Баримт',
    },
    title: 'Миний бүртгэл',
    signedInAs: '{email}-ээр нэвтэрсэн',
    verified: 'Баталгаажсан',
    notVerified: 'Баталгаажаагүй',
    manage: 'Удирдах',
    statusTitle: 'Бүртгэлийн төлөв',
    emailLabel: 'И-мэйл хаяг',
    confirmEmail: 'И-мэйл баталгаажуулах',
    mobileLabel: 'Гар утасны дугаар',
    noNumberYet: 'Дугаар оруулаагүй байна',
    noEmailYet: 'И-мэйл нэмээгүй байна',
    addEmail: 'И-мэйл нэмэх',
    verifyNumber: 'Дугаар баталгаажуулах',

    profile: {
      title: 'Таны мэдээлэл',
      nameLabel: 'Нэр',
      phonePlaceholder: '+976 9911 2233',
      languageLabel: 'Хэл',
      languageHint: 'Танд илгээх и-мэйл, мессежид ашиглана.',
      saveFailed: 'Мэдээллийг тань хадгалж чадсангүй. Дахин оролдоно уу.',
      networkError: 'Сервертэй холбогдож чадсангүй. Холболтоо шалгаад дахин оролдоно уу.',
      phoneHintPrefix: 'Шинэ дугаараа',
      emailHintPrefix: 'Шинэ и-мэйлээ',
      hintSuffix: 'хэсэгт баталгаажуулна уу.',
      vehicleTitle: 'Таны тээврийн хэрэгсэл',
      vehicleHint: 'Идэвхтэй цэнэглэлт дээр харагдана, ижил станцад байгаа бусдаас ялгахад хялбар болно.',
      vehicleBrandLabel: 'Марк',
      vehicleBrandPlaceholder: 'жишээ нь: BYD',
      vehicleModelLabel: 'Загвар',
      vehicleModelPlaceholder: 'жишээ нь: Atto 3',  
      ebarimtTitle: 'И-Баримт хялбар бүртгэл',
      ebarimtHint: 'И-Баримтын 8-9 оронтой хэрэглэгчийн кодоо нэг удаа хадгалснаар хувь хүний баримт бүр таны И-Баримт дансанд автоматаар бүртгэгдэнэ. QR уншуулах шаардлагагүй.',
      ebarimtCustomerNoLabel: 'И-Баримтын 8-9 оронтой хэрэглэгчийн код',
      ebarimtCustomerNoPlaceholder: 'жишээ нь: 12345678',
      saveButton: 'Хадгалах',
      savedLabel: 'Хадгалагдлаа.',
    },

    pin: {
      title: 'PIN код',
      signOutHint: 'PIN кодоо солиход энэ бүртгэлийг ашиглаж буй бусад бүх төхөөрөмжөөс автоматаар гарна.',
      noPinYet: 'Энэ бүртгэлд PIN код алга. Утасны дугаараараа нэвтрэхийн тулд PIN код тохируулна уу.',
      currentLabel: 'Одоогийн PIN код',
      currentBody: 'Баталгаажуулахын тулд одоогийн PIN кодоо оруулна уу.',
      newLabel: 'Шинэ PIN код',
      newBody: 'Нэвтрэхэд ашиглах шинэ 4 оронтой код.',
      confirmLabel: 'Шинэ PIN кодоо давтах',
      confirmBody: 'Шинэ PIN кодоо дахин оруулна уу.',
      again: 'Дахин солих',
      submitButton: 'PIN код солих',
      setButton: 'PIN код тохируулах',
      changed: 'PIN код тань солигдлоо. Бусад төхөөрөмжөөс гарсан байна.',
      failed: 'PIN кодыг тань солиж чадсангүй. Дахин оролдоно уу.',
    },

    chargeTag: {
      title: 'Таны цэнэглэх код',
      body: 'Цэнэглэгч таныг үүгээр таних болно. Бүртгэл үүсэхэд автоматаар үүссэн бөгөөд сүлжээний бүх станц дээр ажиллана.',
      pending: 'Үүсгэж байна — хэсэг хүлээгээд сэргээнэ үү.',
      copy: 'Хуулах',
      copied: 'Хуулагдлаа',
      oneAtATime: 'Нэг дор нэг машин цэнэглэнэ.',
      allStations: 'Бүх станц дээр ажиллана.',
      noAction: 'Тохируулах зүйлгүй — шууд ашиглахад бэлэн.',
    },

    verification: {
      emailConfirmed:
        '{email} баталгаажсан байна. Үүгээр цэнэглэлтийн баримт, бүртгэлийн мэдэгдэл илгээнэ.',
      emailPending:
        'Цэнэглэлтийн баримт, бүртгэлийн мэдэгдэл илгээх боломжтой болгохын тулд {email} хаягаа баталгаажуулна уу. Илгээх холбоос 24 цагийн турш хүчинтэй.',
      emailMissing:
        'Энэ бүртгэлд и-мэйл алга. Цэнэглэлтийн баримтыг и-мэйлээр авах бол «Хувийн мэдээлэл» хэсэгт нэмнэ үү.',
      resendEmail: 'Баталгаажуулах и-мэйл дахин илгээх',
      emailSendFailed: 'Баталгаажуулах и-мэйл илгээж чадсангүй. Дахин оролдоно уу.',
      verificationToken: 'Баталгаажуулах код',
      verificationCode: 'Баталгаажуулах код',
      devCaveat: 'Хөгжүүлэлтийн горим — мессеж илгээх тохиргоо хийгдээгүй тул энд харуулав.',
      phoneTitle: 'Утасны дугаар',
      phoneConfirmed:
        '{phone} баталгаажсан тул анхаарал шаардсан цэнэглэлтийн талаар танд мессеж илгээх боломжтой. Өөр дугаар ашиглах бол «Хувийн мэдээлэл» хэсэгт солиод эндээс баталгаажуулна уу.',
      phonePending:
        'Анхаарал шаардсан цэнэглэлтийн талаар мессеж хүлээн авах, мөн SMS-ээр PIN кодоо сэргээхийн тулд гар утасны дугаараа баталгаажуулна уу.',
      phoneHint: 'Өөр дугаар баталгаажуулах бол энд оруулна уу.',
      sendCode: 'Код илгээх',
      sendNewCode: 'Шинэ код илгээх',
      codeSendFailed: 'Кодыг илгээж чадсангүй. Дахин оролдоно уу.',
      codeLabel: '6 оронтой код',
      codeSentTo: '{destination} руу илгээлээ. 10 минутын дараа хүчингүй болно.',
      codeWrong: 'Энэ код тохирсонгүй. Дахин оролдоно уу.',
      phoneVerified: 'Таны гар утасны дугаар баталгаажлаа.',
      networkError: 'Сервертэй холбогдож чадсангүй. Холболтоо шалгаад дахин оролдоно уу.',
    },

    sessions: {
      title: 'Цэнэглэлтийн түүх',
      unavailable: 'Цэнэглэлтийн түүх боломжгүй байна',
      unavailableBody:
        'Цэнэглэх сүлжээтэй одоохондоо холбогдож чадсангүй тул таны цэнэглэлтүүд харагдахгүй байна. Хэдэн минутын дараа дахин оролдоно уу.',
      empty: 'Анх удаа цэнэглэснээс хойш цэнэглэлтийн түүх энд харагдана.',
      count: '{count} цэнэглэлт',
      filterFrom: 'Эхлэх',
      filterTo: 'Дуусах',
      filterClear: 'Цэвэрлэх',
      filterEmpty: 'Энэ хугацаанд цэнэглэлт алга.',
      filterTitle: 'Шүүх',
      filterByDate: 'Огноогоор',
      filterDays: 'Сүүлийн {n} хоног',
      filterCustom: 'Огноо сонгох',
      filterReset: 'Арилгах',
      filterApply: 'Шүүх',
      report: {
        title: 'Станцын тайлан',
        allTime: 'Бүх хугацаанд',
        close: 'Хаах',
        totalSpent: 'Нийт зарцуулсан',
        balance: 'Хэтэвчний үлдэгдэл',
        sessions: 'Цэнэглэлтийн тоо',
        energy: 'Нийт эрчим хүч',
        average: 'Дундаж төлбөр',
        lastCharge: 'Сүүлд цэнэглэсэн',
        history: 'Энэ станц дахь цэнэглэлтүүд',
        openStation: 'Станц руу очих',
        before: 'Өмнөх үлдэгдэл',
        spent: 'Зарцуулсан',
        after: 'Үлдсэн',
        refunded: 'Хэтэвчинд буцаагдсан',
        perKwh: '1 кВт·ц-ийн үнэ',
        noLedger: 'Энэ цэнэглэлтийн хэтэвчийн бичилт олдсонгүй.',
      },
      connector: '{id}-р холбогч',
      connectorHeader: 'Холбогч',
      started: 'Эхэлсэн',
      duration: 'Үргэлжлэх хугацаа',
      durationShort: 'Хугацаа',
      ended: 'Дууссан',
      balance: 'Үлдэгдэл',
      energy: 'Эрчим хүч',
      cost: 'Төлбөр',
      energyCost: 'Эрчим хүч',
      serviceFee: 'Үйлчилгээний хураамж ({percent}%)',
      feeShort: 'Хураамж {percent}%',
      total: 'Нийт',
      rightNow: 'Одоо',
      station: 'Станц',
      status: 'Төлөв',
      inProgress: 'Үргэлжилж байна',
      completed: 'Дууссан',
      rejected: 'Татгалзсан',
      refunded: 'Буцаагдсан',
      stop: 'Зогсоох',
      stopping: 'Зогсоож байна…',
      stopConfirm: 'Энэ цэнэглэлтийг зогсоох уу?',
      stopYes: 'Тийм, зогсооё',
      stopFailed: 'Цэнэглэлтийг зогсоож чадсангүй. Дахин оролдоно уу.',
      stopAccepted: 'Зогсоох хүсэлтийг хүлээн авлаа. Цэнэглэгч цэнэглэлтийг дуусгаж байна.',
      stopReplied: 'Цэнэглэгч «{status}» гэж хариулав.',
      stopSr: ' {id} дугаартай цэнэглэлт',
      keepCharging: 'Үргэлжлүүлэх',
      stopSrAt: ' {station} дээрх цэнэглэлт',
      actions: 'Үйлдэл',
      caption: 'Таны цэнэглэлтүүд, сүүлийнхээс эхлэн',
      stopAnswered:
        'Цэнэглэгч «{status}» гэж хариулав. Цэнэглэлт үргэлжилсээр байвал станц дээр нь зогсооно уу.',
    },

    ebarimt: {
      metaTitle: 'И-Баримтын түүх',
      title: 'И-Баримтын түүх',
      subtitle:
        'Таны зарцуулсан цахилгааны НӨАТ-ийн баримт',
      empty: 'Одоогоор олгогдсон И-Баримт байхгүй байна.',
      walletTopup: 'Хэтэвч цэнэглэлт',
      sessionTitle: 'Цэнэглэлт #{id} · {station}',
      lotteryLabel: 'Сугалаа №: {id}',
      refundedLabel: 'Буцаагдсан',
      b2bLabel: 'Байгууллагын баримт (TIN: {tin})',
      b2cLabel: 'Хувь хүний баримт (B2C)',
      vatLabel: 'НӨАТ: {amount}',
      viewButton: 'И-Баримт харах',
      getButton: 'И-Баримт авах',
      unissuedLabel: 'Баримт аваагүй',
      unissuedDesc: 'Баримт үүсээгүй байна',
      unavailableTitle: 'Мэдээлэл татахад алдаа гарлаа',
      unavailableBody: 'И-Баримтын мэдээлэл татахад алдаа гарлаа. Та дараа дахин оролдоно уу.',
    },
  },

  wallet: {
    title: '',
    subtitle: '',
    balance: 'Үлдэгдэл',
    balanceHint: 'Цэнэглэлтэд зарцуулах боломжтой',
    debt: 'Төлөх дүн',
    debtHint: 'Цэнэглэлтийн төлбөр үлдэгдлээс давсан байна. Цэнэглэж төлнө үү.',
    frozen: 'Энэ хэтэвч түр хаагдсан байна. Операторт хандана уу.',
    toppedUp: 'Нийт цэнэглэсэн',
    spent: 'Нийт зарцуулсан',
    lowBalance: 'Таны үлдэгдэл {amount}-өөс бага байна. Цэнэглэхийн өмнө хэтэвчээ цэнэглэнэ үү.',
    unavailable: 'Хэтэвчийн үйлчилгээ түр боломжгүй байна. Хэсэг хугацааны дараа дахин оролдоно уу.',

    topUp: {
      title: 'Цэнэглэх',
      chooseAmount: 'Дүнгээ сонгоно уу',
      customAmount: 'Эсвэл дүнгээ оруулна уу',
      customPlaceholder: 'жишээ нь 15000',
      amountLabel: 'Дүн (₮)',
      amountRange: '{min} – {max} хооронд',
      submit: 'Цэнэглэх',
      submitting: 'Нэхэмжлэх үүсгэж байна…',
      invalidAmount: 'Дүнгээ оруулна уу',
      tooSmall: 'Хамгийн бага цэнэглэлт {min}',
      tooLarge: 'Хамгийн их цэнэглэлт {max}',
      disabled: 'Цэнэглэх үйлчилгээ түр боломжгүй байна.',
      payByCard: 'Картаар төлөх',
      payByQr: 'QPay-ээр төлөх',
      redirecting: 'Банкны хуудас руу шилжиж байна…',
      cardTitle: 'Картын төлбөрийг шалгаж байна',
      cardBody: 'Голомт банкны хуудсанд төлбөрөө хийсний дараа үлдэгдэл энд автоматаар шинэчлэгдэнэ.',
      cardReopen: 'Төлбөрийн хуудсыг дахин нээх',
      cardFailed: 'Картын төлбөр амжилтгүй боллоо. Дахин оролдоно уу.',
      saveCard: 'Карт мэдээллийг сануулах /тун удахгүй/',
      saveCardNote: '',
      savedCardsTitle: 'Хадгалсан картууд',
      payWithSaved: '{card} картаар {amount} төлөх',
      payingWithSaved: 'Картаас татаж байна…',
      confirmSavedTitle: 'Хадгалсан картаараа цэнэглэх үү?',
      confirmSavedBody: '{card} картаас {amount} татагдана.',
      confirmSavedYes: 'Тийм, төлье',
      removeCard: 'Устгах',
      removeCardTitle: 'Энэ картыг устгах уу?',
      removeCardBody: '{card} картаар нэг товшилтоор төлөх боломжгүй болно.',
      removeCardYes: 'Тийм, устгая',
      chooseAmountFirst: 'Эхлээд дүнгээ сонгоно уу',
      stepAmount: 'Дүн',
      stepMethod: 'Төлөх арга',
      otherAmount: 'Өөр дүн',
      methodSavedHint: 'Нэг товшилтоор',
      methodCard: 'Карт',
      methodQr: 'QPay',
      methodQrHint: 'QR кодыг Хаан, ХХБ зэрэг банкны аппаараа уншуулна',
      methodSocial: 'SocialPay',
      methodSocialHint: 'SocialPay аппаараа төлнө',
      ctaSocial: 'SocialPay-ээр {amount} төлөх',
      socialTitle: 'SocialPay төлбөрийг шалгаж байна',
      socialBody: 'SocialPay-ээр төлсний дараа үлдэгдэл энд автоматаар шинэчлэгдэнэ.',
      methodToki: 'Toki',
      methodTokiHint: 'Toki аппаараа төлөх',
      ctaToki: 'Toki-оор {amount} төлөх',
      tokiTitle: 'Toki төлбөрийг шалгаж байна',
      tokiBody: 'Toki-оор төлсний дараа үлдэгдэл энд автоматаар шинэчлэгдэнэ.',
      newCard: 'Шинэ карт',
      ctaSaved: '{card} картаар {amount} төлөх',
      ctaCard: 'Картаар {amount} төлөх',
      ctaQr: 'QPay QR авах · {amount}',
    },

    invoice: {
      title: 'Уншуулж төлнө үү',
      amount: 'Төлөх дүн',
      instruction: 'QR кодыг банкны аппаараа уншуулах эсвэл доороос банкаа сонгоно уу.',
      openBank: 'Банкны апп нээх',
      waiting: 'Төлбөр хүлээж байна…',
      checkNow: 'Төлбөрөө хийсэн',
      checking: 'Шалгаж байна…',
      paid: '{amount} таны хэтэвчид нэмэгдлээ.',
      newBalance: 'Шинэ үлдэгдэл: {balance}',
      expired: 'Энэ нэхэмжлэхийн хугацаа дууссан байна. Дахин эхлүүлнэ үү.',
      canceled: 'Энэ нэхэмжлэх цуцлагдсан байна.',
      failed: 'Нэхэмжлэх үүсгэж чадсангүй. Дахин оролдоно уу.',
      notPaidYet: 'Төлбөр хараахан ирээгүй байна. Түр хүлээгээд дахин шалгана уу.',
      startOver: 'Өөр дүнгээр цэнэглэх',
      expiresAt: '{time} хүртэл хүчинтэй',
      qrAlt: 'QPay төлбөрийн QR код',
    },

    history: {
      title: 'Сүүлийн цэнэглэлтүүд',
      empty: 'Одоогоор хөдөлгөөн алга байна.',
      showAll: 'Бүгдийг харах ({count})',
      showLess: 'Хураах',
      viewAll: 'Бүгдийг харах',
      type: {
        TOPUP: 'Хэтэвч цэнэглэлт',
        CHARGE: 'Цэнэглэлтийн төлбөр',
        REFUND: 'Буцаалт',
        ADJUSTMENT: 'Тохируулга',
        BONUS: 'Урамшуулал',
      },
      balanceAfter: 'Үлдэгдэл: {balance}',
    },
  },

  home: {
    map: {
      title: 'Шууд газрын зураг',
      subtitle: 'Сүлжээний холбогчийн төлөв бодит цагт',
      filterLabel: 'Шүүлтүүр',
      fewerFilters: 'Хураах',
      groupPower: 'Хүчин чадал',
      groupCurrent: 'Гүйдэл',
      groupConnector: 'Холбогч',
      groupStatus: 'Төлөв',
      groupPrice: 'Үнэ',
      optionAny: 'Бүгд',
      currentDc: 'DC хурдан',
      currentAc: 'AC',
      powerAtLeast: '{power}+',
      priceUpTo: '{price} хүртэл',
      clearAll: 'Цэвэрлэх',
      clearAllHint: 'Бүх шүүлтүүрийг цэвэрлэх',
      clearFilter: '{name} шүүлтүүрийг цэвэрлэх',
      count: '{count} станц',
      showList: 'Жагсаалт · {count}',
      hideList: 'Жагсаалтыг хаах',
      noResults: 'Энэ шүүлтүүрт тохирох станц олдсонгүй.',
      listCapped: '{total} станцаас {shown}-г харуулж байна',
      seeAllList: 'Бүтэн хайлт нээх',
      locate: 'Ойролцоо',
      locating: 'Хайж байна…',
      resetView: 'Бүх станцыг багтаах',
      directions: 'Замын заавар',
      routeLoading: 'Чиглэл тооцоолж байна…',
      routeFailed: 'Чиглэл олдсонгүй. Түр хүлээгээд дахин оролдоно уу.',
      routeNeedsLocation: 'Чиглэл авахын тулд байршлаа зөвшөөрнө үү.',
      routeArrival: 'Хүрэх цаг',
      routeMinutes: 'мин',
      routeKm: 'км',
      routeTrafficDelay: 'Түгжрэлээс +{min} мин',
      routeNoTraffic: 'Энэ замд түгжрэлийн мэдээлэл алга',
      routeOpenGoogle: 'Google Maps-д нээх',
      routeEnd: 'Чиглэл хаах',
      clusterAria: 'Энэ хэсэгт {count} станц',
      zoomIn: 'Томруулах',
      zoomOut: 'Жижигрүүлэх',
      searchPlaceholder: 'Станц хайх',
      clearSearch: 'Хайлт цэвэрлэх',
      groupCar: 'Машинаа сонгох',
      carHint: 'Машиныхаа цэнэглэх портыг сонгоно уу. Нэг загварын зах зээлийн хувилбарууд өөр порттой байж болох тул өөрийнхөө машиныг шалгаарай.',
      carMatch: 'Таны машинд шууд таарна',
      carUnverified: 'Порт тодорхойгүй — станц дээр шалгана уу',
      favorites: 'Дуртай',
      addFavorite: 'Дуртай цэгт хадгалах',
      removeFavorite: 'Дуртай цэгээс хасах',
      favoriteSaved: 'Дуртай цэгт хадгаллаа · Энэ браузерт хадгалагдана',
      favoriteRemoved: 'Дуртай цэгээс хаслаа',
      nearestSelected: 'Шүүлтүүрт тохирох хамгийн ойр станцыг сонголоо',
      distanceUpdated: 'Зай шинэчлэгдлээ · Шулуун шугамын ойролцоо зай',
      inArea: 'Энэ хэсэгт {count} станц',
      ofTotal: 'Шүүлтүүрт нийт {total} станц тохирсон',
      freshLive: 'Бодит хугацаанд шинэчлэгдсэн',
      freshHour: 'Сүүлийн 1 цагт шинэчлэгдсэн',
      freshStale: 'Мэдээлэл хуучирсан байж болзошгүй',
      freshUnknown: 'Шинэчилсэн огноо баталгаажаагүй',
    },
    title: 'Замдаа сааталгүй — Найдвартай, түргэн цэнэглэлт',
    subtitle:
      'Ойролцоох цэнэглэх станцуудын байршил, холбогчийн сул төлөв, хүчин чадал болон тарифын мэдээллийг бодит цаг хугацаанд харна уу.',
    scrollDown: 'Доош гүйлгэх',
    noStations: 'Одоогоор идэвхтэй цэнэглэх станцын мэдээлэл олдсонгүй. Та түр хүлээгээд дахин оролдоно уу.',
    featuresTitle: 'Ухаалаг цэнэглэгч сүлжээний боломжууд',
    feature1Title: 'Бодит цагийн сул төлөв',
    feature1Body: 'Станц дээр очихоос өмнө холбогч сул байгаа эсэхийг урьдчилан харна.',
    feature2Title: 'Өндөр чадлын цэнэглэгч',
    feature2Body: '180кВт хүртэлх өндөр хурдны тогтмол гүйдлийн (DC) технологи.',
    feature3Title: 'QPay цахим хэтэвч',
    feature3Body: 'Хэтэвчээ хэдхэн секундэд цэнэглэж, төлбөрөө саадгүй барагдуулна.',
    feature4Title: 'Ил тод үнэ тариф',
    feature4Body: 'кВт·ц тутамд тооцох тодорхой үнэ, нууц шимтгэлгүй.',
    howItWorks: 'Үйлчилгээ авах гурван алхам',
    step1Title: '1. Станцаа олох',
    step1Body:
      'Өөрийн байршил эсвэл хаягаар хайн, одоо сул байгаа цэнэглэгч болон холбогчийн төлвийг шууд хараарай.',
    step2Title: '2. Холбогчоо залгах',
    step2Body:
      'Цэнэглэлтийн RFID картаа уншуулах эсвэл гар утасны аппликейшнээр цэнэглэлтийг хялбар эхлүүлнэ.',
    step3Title: '3. Хянаж, төлбөр төлөх',
    step3Body:
      'Цэнэглэх явцад эрчим хүчний зарцуулалт, чадал болон үнийг бодит цагт хянаж, цахим хэтэвчээсээ шууд төлнө.',
    ctaTitle: 'Ухаалаг хэрэглэгч болоход бэлэн үү?',
    ctaBody:
      'Үнэгүй бүртгүүлэн RFID картаа холбож, цахим хэтэвчээ цэнэглэн, төлбөрийн бүх баримтаа нэг дор эмх цэгцтэй хянаарай.',
  },

  errors: {
    loading: 'Ачааллаж байна',
    networkUnreachable:
      'Цэнэглэх сүлжээтэй одоогоор холбогдох боломжгүй байна. Хэсэг хугацааны дараа дахин оролдоно уу.',
    stationsFailed: 'Цэнэглэх цэгүүдийг ачаалж чадсангүй',
    notFoundTitle: 'Ийм хуудас олдсонгүй',
    notFoundCode: 'Алдаа 404',
    notFoundBody:
      'Холбоос хуучирсан эсвэл заасан цэнэглэх цэг нь нийтлэгдэхээ больсон байж магадгүй.',
    goHome: 'Нүүр хуудас руу очих',
    stillStuck: 'Асуудал үргэлжилж байна уу?',
    readHelp: 'Тусламжийн хуудсыг үзэх',
    errorTitle: 'Алдаа гарлаа',
    errorBody:
      'Энэ хуудсыг ачаалж чадсангүй. Цэнэглэх сүлжээ завгүй эсвэл түр холбогдох боломжгүй байж магадгүй.',
    reference: 'Дугаар {digest} — тусламж авахдаа энэ дугаарыг хэлнэ үү.',
    helpContact: 'Тусламж, холбоо барих мэдээлэл',
  },

  stations: {
    title: 'Цэнэглэх цэг хайх',
    subtitle:
      'Сүлжээний холбогчийн сул байдлыг шууд харна уу. Холбогч, хүчин чадлаар шүүх эсвэл ойр байгаагаар нь эрэмбэлээрэй.',
    metaDescription:
      'Цэнэглэх сүлжээг нэр, холбогч, хүчин чадлаар хайж, одоо аль холбогч сул байгааг харна уу.',
    searchLabel: 'Хайх',
    searchPlaceholder: 'Нэр, хаяг эсвэл таних тэмдэг',
    quickPlaceholder: 'Байршил, станцын нэр эсвэл хаягаар хайх...',
    statusLabel: 'Төлөв',
    anyStatus: 'Бүх төлөв',
    connectorLabel: 'Холбогч',
    anyConnector: 'Бүх холбогч',
    minPowerLabel: 'Хамгийн бага хүчин чадал',
    anyPower: 'Бүх хүчин чадал',
    resultView: 'Үр дүнгийн харагдац',
    list: 'Жагсаалт',
    map: 'Газрын зураг',
    updating: 'Үр дүнг шинэчилж байна',
    noMatchTitle: 'Энэ хайлтад тохирох станц алга',
    noMatchFiltered:
      'Хүчин чадлын хязгаарыг өргөжүүлэх, өөр холбогч сонгох эсвэл шүүлтүүрээ цэвэрлээд бүх сүлжээг харна уу.',
    useMyLocation: 'Ойролцоох станц олох',
    locating: 'Байршлыг тогтоож байна…',
    geoDenied: 'Таны байршлыг харах зөвшөөрөл алга. Хаягийн мөрний хажууд байрлах цоож дүрс дээр дарж «Байршил»-ыг зөвшөөрөөд дахин оролдоно уу. Эсвэл дээрх хайлтад станцын нэрийг бичнэ үү.',
    geoTimeout: 'Байршлыг олоход удаж байна. Дахин оролдох эсвэл дээрх хайлтад станцын нэрийг бичнэ үү.',
    geoFailed: 'Таны байршлыг олж чадсангүй. Утасныхаа байршил (GPS)-ыг асаасан эсэхээ шалгана уу, эсвэл дээрх хайлтад станцын нэрийг бичнэ үү.',
    geoUnsupported: 'Энэ хөтөч таны байршлыг илгээж чадахгүй. Дээрх хайлтад станцын нэрийг бичнэ үү.',
    addressMissing: 'Хаяг оруулаагүй байна',
    free: '{available}/{total} сул',
    maxPower: 'Дээд хүчин чадал',
    price: 'Үнэ',
    connectorsTitle: 'Холбогчид',
    chargePoint: 'Цэнэглэх цэг',
    unreachableTitle: 'Энэ станцтай холбогдох боломжгүй байна',
    backToAll: 'Бүх цэнэглэх цэг рүү буцах',
    directions: 'Замын заавар',
    noConnectors: 'Энэ цэнэглэх цэг холбогчийн мэдээлэл хараахан илгээгээгүй байна.',
    scannedConnector: 'Таны уншуулсан хошуу',
    inUseByOther: 'Ашиглагдаж байна',
    connectorN: '{id}-р холбогч: ',
    plugTypeMissing: 'Холбогчийн төрөл оруулаагүй',
    upToPower: '{power}',
    powerMissing: 'Хүчин чадал оруулаагүй',
    outOfService: 'Ашиглалтаас гаргасан',
    nowPower: 'Одоо {power}',
    battery: 'Цэнэг {percent}%',
    nearMe: 'Ойролцоо',
    stopSortingByDistance: 'Зайгаар эрэмбэлэхээ болих',
    clearFilters: 'Шүүлтүүр цэвэрлэх',
    countStations: '{count} станц',
    nearestFirst: ', ойроос нь эхлүүлэн',
    powerOrMore: '{power}-аас дээш',
    searchAria: 'Цэнэглэх станц хайх',
    findChargers: 'Цэнэглэх цэг хайх',
    allChargers: '← Бүх цэнэглэх цэг',
    perKwh: 'нэгж кВт - {price}',
    feeIncluded: 'Үйлчилгээний хураамж {percent}% багтсан',
    unreachableBody:
      'Цэнэглэх сүлжээ энэ цэнэглэх цэгийн талаар хариу өгсөнгүй. Холбогдоогүй эсвэл сүлжээ завгүй байж магадгүй.',
    mapAria: 'Цэнэглэх станцуудын газрын зураг',
    viewStation: 'Станцыг үзэх',
  },

  flow: {
    title: 'Цэнэглэлт',
    // --- the four steps a driver acts on ---
    stepSignIn: 'Нэвтрэх',
    stepConnector: 'Хошуу сонгох',
    stepPlug: 'Хошуугаа залгах',
    stepCharge: 'Цэнэглэх',
    signInBody: 'Цэнэглэлтийн төлбөр хэтэвчнээс тань хасагдах тул эхлээд нэвтэрнэ үү.',
    tagPendingBody:
      'Таны бүртгэлийг цэнэглэлтэд бэлдэж байна. Хэсэг хугацааны дараа хуудсаа шинэчлэх, удаан үргэлжилбэл тусламжид хандана уу.',
    tagPendingCta: 'Бүртгэлээ харах',
    connectorBody: 'Машиндаа тохирох сул хошууг дарж сонгоно уу.',
    scannedUnavailable: 'Таны уншуулсан хошуу одоогоор сул биш байна. Өөр хошуу сонгоно уу.',
    scannedInUseTitle: '{id} хошуу ашиглагдаж байна',
    scannedInUseBody: 'Таны уншуулсан хошууг өөр хүн ашиглаж байна. Доорх сул хошуунуудын аль нэгний QR кодыг уншуулна уу.',
    freeToScanTitle: 'Сул хошуунууд',
    noneFreeToScan: 'Одоогоор өөр сул хошуу алга. Түр хүлээнэ үү.',
    checkingConnector: 'Хошууг шалгаж байна…',
    plugBody: 'Хошуугаа машиндаа залгаад Цэнэглэх товчийг дарна уу.',
    startBody: 'Цэнэглэхэд бэлэн байна. Эцсийн шийдвэрийг станц гаргах бөгөөд татгалзаж болно.',
    changeConnector: 'Өөр хошуу сонгох',
    // --- what happens on its own after Start ---
    waitingTitle: 'Станц хариу өгөхийг хүлээж байна…',
    waitingBody: 'Станц хошууг цоожилж байна.',
    chargingTitle: 'Цэнэглэж байна',
    chargingBody: 'Та энэ хуудсыг орхиж болно — цэнэглэлт үргэлжилнэ.',
    stoppingTitle: 'Зогсоож байна…',
    stoppingBody: 'Станц цэнэглэлтийг дуусгаж, хошууг суллаж байна.',
    doneTitle: 'Дууслаа',
    doneBody: 'Төлбөр хэтэвчнээс хасагдлаа.',
    plugErrorTitle: 'Цэнэглэлт эхэлсэнгүй',
    plugErrorBody:
      'Станц таны машинтай холболтыг баталгаажуулж чадсангүй. Цэнэглэх буугаа салгаад, дахин бүрэн залгаад цэнэглэнэ үү.',
    // --- states and actions ---
    startNow: 'Цэнэглэлт эхлүүлэх',
    starting: 'Станцад хүсэлт илгээж байна…',
    stopNow: 'Цэнэглэлт зогсоох',
    stopping: 'Зогсоож байна…',
    liveEnergy: 'Цэнэглэсэн хэмжээ',
    livePower: 'Одоогийн чадал',
    liveBattery: 'Цэнэг',
    toFullMinutes: '≈ {minutes} мин дүүрэхэд',
    toFullHours: '≈ {hours} ц {minutes} мин дүүрэхэд',
    toFullDone: 'Дүүрч байна',
    leftMinutes: '≈ {minutes} мин үлдсэн',
    leftHours: '≈ {hours} ц {minutes} мин үлдсэн',
    liveCost: 'Одоогийн төлбөр',
    liveElapsed: 'Зарцуулсан хугацаа',
    connectorBusy: 'Бүх хошуу завгүй байна.',
    stationOffline: 'Энэ станц холбогдоогүй тул одоо цэнэглэлт эхлүүлэх боломжгүй.',
    lastSeenHint: 'Сүүлд холбогдсон: {time}',
    localOnlyTitle: 'Станц дээр нь эхлүүлнэ',
    localOnlyBody:
      'Энэ сүлжээнд цэнэглэлтийг станц дээр нь эхлүүлдэг. Картаа уншуулаад хошуугаа залгахад энэ хуудас өөрөө шинэчлэгдэнэ.',
    plugConfirm: 'Цэнэглэх',
    qrRequiredTitle: 'QR код уншуулна уу',
    tariff: {
      yours: 'Таны одоогийн тариф',
      free: 'Үнэгүй · дотоод хэрэглэгч',
      station: 'Станцын тариф',
      now: 'одоо',
      otherHours: 'Бусад цагт',
    },
    plugNotDetected:
      'Цэнэглэгч хошуу бүрэн залгагдсан эсэхийг дахин шалгана уу',
    stopButton: 'Зогсоох',
    confirmStartTitle: 'Цэнэглэлт эхлүүлэх үү?',
    confirmStartBody: '{connector} дээр цэнэглэлт эхэлнэ.',
    confirmStartYes: 'Тийм, эхлүүлье',
    stepOf: 'Алхам {n}/{total}',
    nextUp: 'Дараа нь: {step}',
    allStepsDone: 'Бүх алхам дууслаа',
    nudgeSignIn: 'Утасны дугаараа оруулж нэвтэрнэ үү',
    nudgeConnector: 'Хошуун дээрх QR кодыг уншуулна уу',
    nudgeCharge: 'Хошуугаа залгасан бол энд дарна уу',
    nudgeStartYes: 'Энд дарж цэнэглэлтээ эхлүүлнэ үү',
    nextStepHint: 'Одоо үүнийг хийнэ үү',
    plugStep1: 'Цэнэглэгчээс хошуугаа авна.',
    plugStep2: 'Машиныхаа цэнэглэх оролт руу залгана.',
    plugStep3: 'Доорх «Цэнэглэх» товчийг дарна.',
    ebarimtTitle: 'И-Баримт',
    ebarimtPersonal: 'Хувь хүн',
    ebarimtOrg: 'Байгууллага',
    ebarimtOrgLabel: 'Байгууллагын регистрийн дугаар',
    ebarimtOrgPlaceholder: 'Жишээ: 1234567',
    ebarimtOrgChecking: 'Шалгаж байна…',
    ebarimtOrgInvalid: 'Байгууллага олдсонгүй. Дугаараа шалгана уу.',
    ebarimtAutoNote: 'Цэнэглэлт дуусахад цэнэглэсэн дүнгээр автоматаар олгоно.',
    ebarimtPending: 'И-Баримт олгож байна…',
    ebarimtFailed: 'И-Баримт автоматаар үүссэнгүй. «И-Баримт авах» товчийг дарна уу.',
    confirmStopTitle: 'Энэ цэнэглэлтийг зогсоох уу?',
    confirmStopBody: 'Станц цэнэглэлтийг дуусгаж, хошууг суллана.',
    confirmStopYes: 'Тийм, зогсооё',
    confirmKeep: 'Үргэлжлүүлэх',
    confirmCancel: 'Цуцлах',
    refreshFailed: 'Шууд мэдээлэл түр тасарлаа — дахин холбогдож байна…',
    viewReceipt: 'Энэ цэнэглэлтийг харах',
    unlockNow: 'Хошуу сугалах',
    unlockFailed: 'Хошуу суллагдсангүй. Станцын товчийг дарна уу.',
    unlockRejected: 'Станц «{status}» гэж хариулав. Станц дээрээ суллана уу.',
    startAnother: 'Дахин цэнэглэх',
    gunsTitle: 'Хошуунууд',
    ebarimtIssued: 'И-Баримт үүссэн',
    ebarimtGet: 'И-Баримт авах',
  },

  start: {
    couldNotStartTitle: 'Амжилтгүй',
    requestFailed: 'Хүсэлт илгээгдсэнгүй',
    signInCta: 'Нэвтэрч эхлүүлэх',
    connectorOption: 'Хошуу {id}',
    rejectedBody: 'Станц «{status}» гэж хариулав. Өөр хошуу сонгох эсвэл станц дээрээ эхлүүлнэ үү.',
  },


  auth: {
    checkFields: 'Тэмдэглэсэн талбаруудаа шалгана уу',
    networkError: 'Сервертэй холбогдож чадсангүй. Холболтоо шалгаад дахин оролдоно уу.',
    loadingForm: 'Маягтыг ачааллаж байна',
    phoneLabel: 'Утасны дугаар',
    phonePlaceholder: '9911 2233',
    phoneHint: 'Баталгаажуулах код энэ дугаар руу SMS-ээр илгээгдэнэ.',
    pinLabel: 'PIN код',
    pinHint: '4 оронтой PIN кодоо оруулна уу',
    newPinLabel: 'PIN код',
    confirmPinLabel: 'PIN код давтах',
    pinMismatch: 'PIN код таарахгүй байна. Дахин оруулна уу.',
    codeLabel: '6 оронтой код',
    codeInvalid: '6 оронтой кодоо оруулна уу',
    codeSentTo: '{destination} дугаар руу 6 оронтой код илгээлээ. Код 10 минутын турш хүчинтэй.',
    resendCode: 'Код дахин илгээх',
    resendIn: 'Код дахин илгээх ({seconds} сек)',
    changeNumber: 'Дугаар солих',
    stepOf: 'Алхам {step}/3',
    continue: 'Үргэлжлүүлэх',
    verifyCode: 'Баталгаажуулах',
    visualSlide1Title: 'Ухаалаг, хялбар хяналт',
    visualSlide1Body: 'Үйлдэл бүр тань үнэ цэнэтэй.',
    visualSlide2Title: 'Өөрт ойрхон цэнэглэгчийг хайх',
    visualSlide2Body: 'Нэг дараад шууд ашиглана.',
    visualSlide3Title: 'Төлбөрийн бүх шийдэл',
    visualSlide3Body: 'Таны хэрэгцээнд нийцэх саналууд.',
    visualCharging: 'Цэнэглэж байна',
    devHelper: 'Хөгжүүлэлтийн туслах',
    devHintBody:
      'И-мэйл, SMS илгээх тохиргоо хараахан хийгдээгүй тул нууц кодыг илгээхийн оронд энд харуулж байна. EMAIL_PROVIDER болон SMS_PROVIDER тохируулсны дараа энэ хэсэг алга болно; продакшнд хэзээ ч харагдахгүй.',
    yourCodeIs: 'Таны код',

    login: {
      metaTitle: 'Нэвтрэх',
      metaDescription:
        'Цэнэглэлт эхлүүлэх, түүхээ харахын тулд цэнэглэлтийн бүртгэлдээ нэвтэрнэ үү.',
      title: 'Нэвтрэх',
      subtitle: 'Утасны дугаар болон PIN кодоороо нэвтэрнэ үү.',
      helpCenter: 'Тусламжийн төв',
      failed: 'Нэвтэрч чадсангүй.',
      forgotPin: 'PIN кодоо мартсан уу?',
      submit: 'Нэвтрэх',
      createAccount: 'Бүртгэл үүсгэх',
    },

    register: {
      metaTitle: 'Бүртгүүлэх',
      metaDescription:
        'Цэнэглэлт эхлүүлж, баримтаа нэг дор хадгалахын тулд цэнэглэлтийн бүртгэл үүсгэнэ үү.',
      title: 'Бүртгэл үүсгэх',
      subtitle: 'Гар утасны дугаараараа хэдхэн алхмаар бүртгүүлнэ үү.',
      failed: 'Бүртгэл үүсгэж чадсангүй.',
      phoneTitle: 'Гар утасны дугаар',
      codeTitle: 'Баталгаажуулах код',
      pinTitle: 'PIN код үүсгэх',
      pinBody: 'Нэвтрэхэд ашиглах 4 оронтой нууц кодоо үүсгэнэ үү.',
      submit: 'Бүртгүүлэх',
      agreePrefix: 'Би ',
      termsLink: 'Нөхцөл',
      agreeMiddle: ', ',
      privacyLink: 'Нууцлалын бодлогыг',
      agreeSuffix: ' зөвшөөрч байна',
      mustAccept: 'Үргэлжлүүлэхийн тулд нөхцөлийг зөвшөөрнө үү',
    },

    forgot: {
      metaTitle: 'PIN код мартсан',
      metaDescription: 'SMS-ээр код аваад шинэ 4 оронтой PIN код тохируулна уу.',
      title: 'PIN код сэргээх',
      subtitle: 'Бүртгэлтэй дугаар руу тань баталгаажуулах код илгээнэ.',
      failed: 'PIN кодыг шинэчилж чадсангүй.',
      phoneTitle: 'Гар утасны дугаар',
      codeTitle: 'Баталгаажуулах код',
      pinTitle: 'Шинэ PIN код',
      pinBody: 'Бусад төхөөрөмж дээрх нэвтрэлт автоматаар цуцлагдана.',
      submit: 'Хадгалах',
      backToSignIn: 'Нэвтрэх хуудас руу буцах',
    },

    verify: {
      metaTitle: 'И-мэйлээ баталгаажуулах',
      metaDescription: 'Цэнэглэлтийн бүртгэл дээрх и-мэйл хаягаа баталгаажуулна уу.',
      title: 'И-мэйлээ баталгаажуулах',
      subtitle: 'Хормын зуур үргэлжилнэ — өөр юу ч хийх шаардлагагүй.',
      confirming: 'И-мэйл хаягийг баталгаажуулж байна…',
      missingToken:
        'Энэ холбоост баталгаажуулах кодгүй байна. И-мэйл дэх холбоосыг дахин нээнэ үү.',
      invalidToken: 'Энэ баталгаажуулах холбоос хүчингүй болсон байна. Хугацаа нь дууссан байж магадгүй.',
      confirmed: 'И-мэйл баталгаажлаа',
      failedTitle: 'Энэ холбоосыг баталгаажуулж чадсангүй',
      signInFirst: 'Шинэ холбоосыг зөвхөн нэвтэрсэн бүртгэл рүү илгээх боломжтой. Эхлээд нэвтэрч орно уу.',
      resendFailed: 'Одоохондоо шинэ холбоос илгээж чадсангүй. Хэсэг хугацааны дараа дахин оролдоно уу.',
      resent: 'Шинэ баталгаажуулах холбоос удахгүй очно.',
      resentTo: 'Шинэ баталгаажуулах холбоосыг {destination} руу илгээлээ. 24 цагийн турш хүчинтэй.',
      retryShortly: 'Сервертэй холбогдож чадсангүй. Хэсэг хугацааны дараа дахин оролдоно уу.',
      resend: 'Шинэ холбоос илгээх',
      confirmedBody:
        'Баярлалаа — хаяг тань баталгаажсан тул цэнэглэлтийн баримт, бүртгэлийн мэдэгдэл танд хүрнэ.',
      goToAccount: 'Бүртгэл рүүгээ очих',
      needSomethingElse: 'Өөр зүйл хэрэгтэй юу?',
    },
  },

  pricing: {
    metaTitle: 'Үнэ тариф',
    metaDescription:
      'Цэнэглэлтийн төлбөрийг киловатт-цагаар тооцно. Цэнэглэх цэг бүр операторынхоо тогтоосон өөрийн тарифтай бөгөөд залгахаас өмнө харагдана.',
    title: 'Үнэ тариф',
    intro:
      'Цэнэглэлтийн төлбөрийг авсан эрчим хүчээр (кВт·ц) тооцно. Цэнэглэх цэг бүр өөрийн тарифтай.',
    howTitle: 'Төлбөрийг хэрхэн тооцох вэ',
    energyTitle: 'Хугацаа биш, эрчим хүч',
    energyBody:
      'Цэнэглэх цэг таны машины бодитоор авсан эрчим хүчийг хэмждэг. Нэг цэнэглэлтийн төлбөр нь тэр хэмжээг цэнэглэх цэгийн тарифаар үржүүлсэн дүн юм.',
    perPointTitle: 'Тариф нь цэнэглэх цэг тус бүрээр тогтоогддог',
    perPointBody:
      'Операторууд тарифаа тус тусад нь тогтоодог тул замын хажуугийн хурдан цэнэглэгч, зогсоол дахь удаан цэнэглэгч хоёр ижил үнэтэй байхгүй. Тариф тохируулаагүй цэнэглэх цэг үнийн оронд зураас харуулна.',
    recordedTitle: 'Хэтэвчнээс төлөгдөнө',
    recordedBody:
      'Хэтэвчээ QPay-ээр цэнэглэсэн бол дууссан цэнэглэлт бүрийн төлбөр тэр үлдэгдлээс автоматаар суутгагдана. Цэнэглэлт бүр хэтэвчийн түүхэнд бүртгэгдэнэ.',
    notesTitle: 'Анхаарах зүйл',
    note1:
      'Захиалга, гишүүнчлэл гэж байхгүй. Та зөвхөн бодитоор авсан эрчим хүчнийхээ төлбөрийг төлнө.',
    note2:
      'Мөнгийг зөвхөн QPay таны банкны апп дотор татдаг. Энэ сайт таны картын мэдээллийг хэзээ ч харахгүй.',
    note3:
      'Талбайн эзэн зогсоолын хураамж авдаг бол энэ нь цэнэглэлтийн тарифаас тусдаа бөгөөд энд харуулаагүй болно.',
    currentTitle: 'Одоогийн тарифууд',
    pricedCount: 'Нийт {total} цэнэглэх цэгээс {priced} нь киловатт-цагийн үнээ нийтэлсэн байна.',
    noneCount: 'Оператор бүр цэнэглэх цэгээ тохируулах явцдаа үнээ нийтэлдэг.',
    failedTitle: 'Тариф боломжгүй байна',
    failedBody:
      'Одоогийн үнийг унших гэж цэнэглэх сүлжээтэй холбогдож чадсангүй. Хэдэн минутын дараа дахин оролдоно уу.',
    emptyBody: 'Одоогоор нийтлэгдсэн цэнэглэх цэг байхгүй тул үнэ тооцох зүйл алга.',
    caption: 'Цэнэглэх цэгүүд, киловатт-цагийн үнэ болон дээд хүчин чадлын хамт',
    colChargePoint: 'Цэнэглэх цэг',
    colPlugs: 'Холбогч',
    colAvailable: 'Сул холбогч',
    colMaxPower: 'Дээд чадал',
    colPrice: 'Нэгж кВт',
    footnote:
      'Энэ хуудас ачаалагдах бүрд үнийг цэнэглэх сүлжээнээс уншина. Оператор тарифаа хэдийд ч өөрчилж болох бөгөөд эхлэхийн өмнөхөн станцын хуудсанд харагдсан дүн хүчинтэй байна.',
  },

  help: {
    metaTitle: 'Тусламж',
    metaDescription:
      'Цэнэглэх цэг олох, холбогчийн төрөл, цэнэглэх карт, хэтэвч, PIN код болон холбогдоогүй станцын талаарх түгээмэл асуултын хариулт.',
    title: 'Тусламж',
    intro:
      '{brand}-ийн талаар жолооч нарын хамгийн их асуудаг асуултууд. Хариултаа эндээс олохгүй бол хуудасны төгсгөлд холбоо барих мэдээлэл байгаа.',
    faqTitle: 'Түгээмэл асуултууд',

    q1: 'Цэнэглэх цэгийг хэрхэн олох вэ?',
    a1: '«Цэнэглэх цэг хайх» хэсгийг нээнэ үү. Сүлжээний бүх цэнэглэх цэг холбогчийн шууд төлөвтэйгээ харагдана. Нэр, хаягаар хайх эсвэл холбогчийн төрөл, хамгийн бага хүчин чадал, одоо сул эсэхээр шүүнэ үү. Хөтөчид байршил хуваалцахыг зөвшөөрвөл жагсаалт зайгаар эрэмбэлэгдэнэ. Станцыг нээвэл хаяг, тариф, холбогч бүр болон замын зааврын холбоос харагдана.',
    q2: 'Станцын төлөв юуг илэрхийлэх вэ?',
    a2: '«Одоо сул байна» гэдэг нь дор хаяж нэг холбогч сул, ажиллагаатай байгааг хэлнэ. «Бүх холбогч завгүй» гэдэг нь цэнэглэх цэг холбогдсон боловч бүх холбогч завгүй, захиалагдсан эсвэл эвдэрсэн байгааг хэлнэ. «Холбогдоогүй» гэдэг нь цэнэглэх цэг сүлжээтэй холбоо тасарсныг хэлнэ. Холбогч бүр мөн Бэлтгэж байна, Цэнэглэж байна, Эвдэрсэн зэрэг өөрийн төлвөө мэдээлдэг.',
    q3: 'Цэнэглэх карт гэж юу вэ, яагаад холбох ёстой вэ?',
    a3: 'Цэнэглэх карт гэдэг нь цэнэглэлтийг зөвшөөрүүлэхийн тулд уншигч дээр уншуулдаг RFID карт эсвэл түлхүүрийн оосор юм. Түүний дугаарыг «Миний бүртгэл» хэсэгт нэмбэл цэнэглэлтийн түүх тань энд харагдана — өгсөн эрчим хүч, үргэлжилсэн хугацаа, цэнэглэлт тус бүрийн төлбөр. Холбосон карт мөн таны хэтэвчний үлдэгдлээс төлбөрөө төлнө. Нэгээс олон карт холбож, хүссэн үедээ салгаж болно.',
    q4: 'Хэтэвч хэрхэн ажилладаг вэ?',
    a4: 'Хэтэвчээ QPay-ээр цэнэглэнэ үү — бэлэн дүнгүүдээс сонгох эсвэл өөрийн дүнгээ оруулаад QR кодыг банкны аппаараа уншуулна. QPay төлбөрийг баталгаажуулмагц үлдэгдэл шинэчлэгдэнэ. Цэнэглэлт дуусахад төлбөр нь тэр үлдэгдлээс автоматаар суутгагдаж, хэтэвчийн түүхэнд бүртгэгдэнэ. Энэ сайт таны картын мэдээллийг хэзээ ч харахгүй; төлбөр бүхэлдээ таны банкны апп дотор явагдана.',
    q5: 'PIN кодоо хэрхэн сэргээх вэ?',
    a5: 'Нэвтрэх хуудасны «PIN кодоо мартсан уу?» дээр дарж бүртгэлийнхээ утасны дугаарыг оруулна уу. Бид 10 минут хүчинтэй 6 оронтой кодыг SMS-ээр илгээнэ; түүнийг оруулаад шинэ 4 оронтой PIN код сонгоно. PIN кодоо сэргээхэд бусад бүх төхөөрөмжөөс гарна. PIN кодыг дараалан 5 удаа буруу оруулбал бүртгэл 15 минут түгжигдэж, 10 удаа буруу оруулбал зөвхөн сэргээснээр нээгдэнэ.',
    q6: 'Станц яагаад «холбогдоогүй» гэж харагдаж байна вэ?',
    a6: 'Цэнэглэх цэгүүд сүлжээтэй тогтмол холбогддог. Гар утасны сүлжээ тасрах, цахилгаан таслагдах, засвар үйлчилгээ хийгдэх зэргээр энэ холбоо тасарвал сүлжээ холбогчид юу болж байгааг мэдэхээ болих тул станцыг «холбогдоогүй» гэж тэмдэглэнэ. Холбогдоогүй цэнэглэх цэг ихэвчлэн RFID картаар дотооддоо ажилладаг тул та тэнд байгаа бол туршиж үзэх нь зүйтэй. Цэнэглэх цэг дахин холбогдмогц цэнэглэлт сүлжээнд бүртгэгдэнэ.',
    q7: 'Энэ аппаас цэнэглэлт эхлүүлж болох уу?',
    a7: 'Зөвхөн оператор алсаас эхлүүлэх боломжийг идэвхжүүлсэн бөгөөд сүлжээ таних холбосон карттай тохиолдолд боломжтой. Боломжтой үед нэвтэрсний дараа станцын хуудсанд эхлүүлэх товч харагдана; үгүй бол ердийнхөөрөө цэнэглэх цэг дээр картаа уншуулна уу.',
    q8: 'Миний цэнэглэлт түүхэнд харагдахгүй байна',
    a8: 'Цэнэглэлтийг цэнэглэх картаар тань тааруулдаг тул ашигласан карт тань «Миний бүртгэл» хэсэгт холбогдсон эсэхийг шалгана уу — дугаар нь том жижиг үсгийн хамт яг таарах ёстой. Цэнэглэх цэг холбогдоогүй байхад эхэлсэн цэнэглэлт нь тухайн цэг дахин холбогдож мэдээллээ илгээсний дараа л харагдана.',

    plugsTitle: 'Холбогчийн төрлүүд',
    plugsIntro:
      'Таны машин эдгээрийн нэг эсвэл хоёрыг нь дэмждэг. Станц руу явахаасаа өмнө станцын хуудсанд холбогчийн төрлийг шалгана уу — буруу залгууртай хурдан цэнэглэгч ямар ч хэрэггүй.',
    plug1: 'Type 2 (Mennekes)',
    plug1Body:
      'Европ дахь стандарт AC холбогч бөгөөд нийтийн AC баганы үндсэн залгуур. Ихэвчлэн 7-22 кВт — удаан зогсоход тохиромжтой, түргэн цэнэглэхэд биш.',
    plug2: 'CCS2 (Combo 2)',
    plug2Body:
      'Доор нь хоёр нэмэлт DC зүүтэй Type 2 холбогч. Хамгийн түгээмэл DC хурдан цэнэглэх стандарт, ихэвчлэн 50 кВт ба түүнээс дээш, кабель нь цэнэглэх цэгт бэхлэгдсэн байдаг.',
    plug3: 'CHAdeMO',
    plug3Body:
      'Японы хуучин DC хурдан цэнэглэх стандарт, Nissan Leaf болон импортын хэд хэдэн загварт хэвээр ашиглагдаж байна. Ихэвчлэн 50-100 кВт хүртэл.',
    plug4: 'GB/T',
    plug4Body:
      'Хятадын DC хурдан цэнэглэх стандарт, Хятадаас импортолсон олон тээврийн хэрэгсэлд суурилуулсан байдаг. CCS2, CHAdeMO-той биетээр нийцэхгүй.',
    plug5: 'Type 1 (J1772)',
    plug5Body:
      'Японы болон Хойд Америкийн хуучин машинуудад байдаг нэг фазын AC холбогч. Зөвхөн AC тул цэнэглэлт удаан.',
    plug6: 'Schuko',
    plug6Body:
      'Энгийн гэрийн залгуур. Ойролцоогоор 2-3 кВт-ын сүүлчийн арга; шөнөжингөө цэнэглэхэд тохиромжтой, замын дундах зогсолтод биш.',

    contactTitle: 'Холбоо барих',
    contactBody:
      'Цэнэглэх цэгийн эвдрэл — салдаггүй холбогч, гэмтсэн кабель, унтарсан дэлгэц — гарвал энэ сайтад харагдах цэнэглэх цэгийн нэр болон төхөөрөмж дээр хэвлэгдсэн дугаарыг хэлнэ үү.',
    contactPlaceholderBody:
      'Оператортой холбогдохдоо цэнэглэх цэг дээр хэвлэгдсэн утас эсвэл и-мэйлийг ашиглана уу.',

    safetyTitle: 'Цэнэглэх цэг дээрх аюулгүй байдал',
    safety1: 'Хагарсан, шатсан эсвэл дотроо норсон кабель, холбогч бүү ашиглаарай.',
    safety2: 'Салгахаасаа өмнө цэнэглэлтийг зогсооно уу; ачаалалтай байхад кабелийг бүү тат.',
    safety3: 'Хүн бүдрэхгүйн тулд кабелийг явган хүний замаас зайлуулаарай.',
    safety4: 'Ослын үед төхөөрөмж дээрх зогсоох товчийг дараад операторт залгана уу.',

    moreTitle: 'Бусад',
    howPricingWorks: 'Үнэ хэрхэн тооцогддог вэ',
  },

  assistant: {
    label: 'Eplug туслах',
    greeting: 'Сайн байна уу! Цэнэглэлт, хэтэвч, е-баримт эсвэл станцын талаар асуугаарай.',
    placeholder: 'Асуултаа бичнэ үү…',
    send: 'Илгээх',
    thinking: 'Бодож байна…',
    error: 'Туслахтай холбогдож чадсангүй. Дахин оролдоно уу.',
    signInHint: 'Өөрийн хэтэвч, цэнэглэлтийн талаар асуухын тулд нэвтэрнэ үү.',
    newChat: 'Шинэ чат',
    close: 'Туслахыг хаах',
    open: 'Туслах нээх',
  },

  guide: {
    skip: 'Алгасах',
    next: 'Дараах →',
    done: 'Ойлголоо ✓',
    close: 'Зааврыг хаах',
    dontShowAgain: 'Дахиж харахгүй',
    menuItem: 'Заавар үзэх',
    replay: 'Танилцуулгыг дахин үзэх',
    steps: {
      accountNav: {
        tag: 'Бүртгэл',
        title: 'Таны бүртгэлийн самбар',
        description:
          'Хувийн мэдээлэл, хэтэвч, цэнэглэлтийн түүх, е-баримт — бүгд энэ цэснээс нэг товшилтоор нээгдэнэ.',
      },
      wallet: {
        tag: 'Хэтэвч',
        title: 'Хэтэвчээ цэнэглээрэй',
        description:
          'Цэнэглэлт урьдчилсан төлбөртэй. QPay-ээр хэтэвчээ цэнэглээд, үлдэгдэл болон гүйлгээгээ эндээс хянаарай.',
      },
      sessions: {
        tag: 'Түүх',
        title: 'Цэнэглэлтийн түүх',
        description:
          'Цэнэглэлт бүрийн кВт·ц, төлбөр, хугацааг эндээс харна. Явагдаж буй цэнэглэлт ч энд харагдана.',
      },
      chargeTag: {
        tag: 'Цэнэглэх',
        title: 'QR уншуулж цэнэглэх',
        description:
          'Станцын залгуур дээрх QR кодыг утасныхаа камераар уншуулахад тухайн цэг шууд нээгдэж, цэнэглэлтээ эхлүүлнэ. Энэ бол таны цэнэглэх код — дэмжлэгт хандахад хэрэг болно.',
      },
      map: {
        tag: 'Станц',
        title: 'Ойролцоох станц хайх',
        description:
          'Нүүр хуудасны газрын зураг дээр станц бүрийн сул залгуур, хүчин чадал, үнийг шууд харна.',
      },
      menu: {
        tag: 'Цэс',
        title: 'Таны цэс',
        description:
          'Бүртгэл рүүгээ орох, энэ зааврыг дахин үзэх, системээс гарах — бүгд эндээс. Амжилттай цэнэглээрэй!',
      },
    },
  },

  notifications: {
    label: 'Мэдэгдэл',
    markAllRead: 'Бүгдийг унших',
    clear: 'Цэвэрлэх',
    clearConfirm: 'Бүгдийг устгах уу?',
    clearYes: 'Тийм',
    clearNo: 'Болих',
    empty: 'Одоогоор мэдэгдэл алга.',
    sessionStarted: 'Цэнэглэлт эхэллээ',
    sessionStartedBody: '{station} · цэнэглэж байна',
    sessionFinished: 'Цэнэглэлт дууслаа',
    unknownStation: 'Цэнэглэх станц',
  },

  download: {
    metaTitle: 'Апп татах',
    metaDescription:
      'Eplug аппыг iOS эсвэл Android утсандаа татаж авах, эсвэл хөтчөөрөө шууд ашиглах.',
    title: 'Eplug аппыг татах',
    subtitle: 'Утасныхаа камерыг код руу чиглүүлнэ үү — нэмэлт апп хэрэггүй.',
    getApp: 'Татах',
    heroBadge: 'Eplug · ЦМ цэнэглэх апп',
    heroTitleStart: 'Eplug-аар машинаа ',
    heroTitleHighlight: 'хурдан, хялбар',
    heroTitleEnd: 'цэнэглэ',
    heroSubtitle: 'Станц хайж, QR-аар төлбөр хийж, wallet ашиглан нэг товшоод цэнэглэлтээ эхлүүл.',
    heroCtaPrimary: 'Апп татах',
    heroCtaSecondary: 'Станц харах',
    heroStatStations: 'станц',
    heroStatConnectors: 'холбогч',
    ios: {
      name: 'iOS',
      store: 'App Store',
      note: 'iOS 13 ба түүнээс дээш хувилбар шаардана.',
    },
    android: {
      name: 'Android',
      store: 'Google Play',
      note: 'Android 7.0 ба түүнээс дээш хувилбар шаардана.',
    },
    web: {
      name: 'Вэб хувилбар',
      goToHomepage: 'Шууд цэнэглэх',
      note: 'Апп татах шаардлагагүй — ямар ч хөтчөөс станцаа сонгон шууд төлж цэнэглэнэ.',
    },
    guide: {
      title: 'Хэрхэн ажилладаг вэ',
      subtitle: 'Апп суулгахаас эхлээд И-Баримт авах хүртэлх бүх алхам.',
      s1Title: 'Апп татах',
      s1Body:
        'Дээрх кодыг уншуулж App Store эсвэл Google Play-ээс суулгана. Эсвэл юу ч суулгалгүй вэб хуудсыг ашиглаж болно.',
      s2Title: 'Бүртгүүлэх',
      s2Body:
        'Утасны дугаараа оруулж, ирсэн 6 оронтой кодыг баталгаажуулаад 4 оронтой PIN код үүсгэнэ.',
      s3Title: 'Хэтэвчээ цэнэглэх',
      s3Body:
        'QPay-ээр хэтэвчээ цэнэглэнэ. Цэнэглэлтийн төлбөр энэ үлдэгдлээс хасагдах тул замдаа гарахаасаа өмнө цэнэглээрэй.',
      s4Title: 'Карт холбох',
      s4Body:
        'RFID картан дээрх дугаараа бүртгэлдээ нэмнэ. Станц таныг үүгээр танина.',
      s5Title: 'Станц олох',
      s5Body:
        'Газрын зураг дээр станц бүрийн сул холбогч, чадал, 1 кВт·ц-ийн үнэ шууд харагдана.',
      s6Title: 'Кабелиа залгах',
      s6Body:
        'Эхлээд кабелиа машиндаа залгана. Үгүй бол станц кабелиа цоожлохгүй.',
      s7Title: 'Цэнэглэлт эхлүүлэх',
      s7Body:
        'Аппаас эхлүүлэх эсвэл картаа станцын уншигч дээр барина. Станц эцсийн шийдвэрийг гаргах бөгөөд татгалзаж болно.',
      s8Title: 'Дуусгаж төлөх',
      s8Body:
        'Аппаас зогсоох эсвэл кабелиа салгана. Цэнэглэлт хаагдмагц төлбөр хэтэвчнээс автоматаар хасагдана.',
      s9Title: 'И-Баримт авах',
      s9Body:
        'Дууссан цэнэглэлт бүрийн И-Баримтыг цэнэглэлтийн түүхээсээ авна.',
    },
  },

  terms: {
    metaTitle: 'Үйлчилгээний нөхцөл (төсөл)',
    metaDescription:
      '',
    draftTitle: '',
    draftBody:
      '',
    title: 'Үйлчилгээний нөхцөл',
    intro: '{brand} вэбсайт болон түүнд тодорхойлсон цэнэглэх сүлжээг ашиглах журам.',
    seeAlsoPrefix: 'Мөн энэ апп таны талаар юу хадгалдгийг тайлбарласан',
    privacyLink: 'нууцлалын бодлого',
    seeAlsoSuffix: '-ыг үзнэ үү.',

    s1: 'Энэ үйлчилгээний тухай',
    s1a:
      '{brand} нь цэнэглэх сүлжээний цэнэглэх цэгүүд, тэдгээрийн сул байдал, тарифыг харуулж, жолоочид цэнэглэлтээ нэг дор жагсаах бүртгэл хөтлөх боломж олгодог вэбсайт юм. Цэнэглэх цэгүүд өөрсдөө сүлжээний операторын мэдэлд байдаг.',
    s1b:
      'Энэ сайтыг ашиглах нь өөрөө цэнэглэлтийн гэрээ үүсгэхгүй. Цэнэглэлтийн төлбөрийг хэнд, хэр хэмжээгээр төлөх нь операторт эсэхтэй байгуулсан тохиролцоогоор зохицуулагдана.',

    s2: 'Таны бүртгэл',
    s2a:
      'Та SMS-ээр ирсэн нэг удаагийн кодоор баталгаажуулсан гар утасны дугаар болон өөрийн сонгосон 4 оронтой PIN кодоор нэвтэрнэ. PIN кодоо бусдад бүү хэл; түүнийг болон таны дугаарыг мэдсэн хүн таны цэнэглэлтийн түүхийг харж, хэтэвчний үлдэгдлийг зарцуулж чадна. Хэн нэгэн нэвтэрсэн гэж бодож байвал операторт нэн даруй мэдэгдэнэ үү.',
    s2b:
      'Нэг бүртгэл нэг хүнд зориулагдана. Та зөвхөн өөрийн цэнэглэх картуудын дугаарыг холбож болно. Өөрийнх биш картыг бүү холбоорой: ингэснээр өөр жолоочийн цэнэглэлт танд харагдах бөгөөд буруу ашигласанд тооцогдож болно.',

    s3: 'Цэнэглэх цэг ашиглах',
    s3a:
      'Төхөөрөмж дээр харагдах заавар болон тухайн байршлын дүрмийг дагана уу. Гэмтэлтэй харагдаж буй тоног төхөөрөмжийг бүү ашиглаарай. Цэнэглэх цэгийг задлах, өөрчлөх, саад учруулах гэж бүү оролдоорой, мөн цэнэглээгүй үедээ цэнэглэх байрыг бүү хаагаарай.',
    s3b:
      'Та өөрийн тээврийн хэрэгсэл болон түүний цэнэглэх төхөөрөмжийн төлөө, мөн тухайн холбогч, хүчин чадал түүнд тохирох эсэхийг тодорхойлох үүрэгтэй.',

    s4: 'Хүртээмж ба үнэн зөв байдал',
    s4a:
      'Сул байдал, холбогчийн төлөв, тарифыг цэнэглэх сүлжээнээс хамгийн сүүлд мэдээлсэн байдлаар харуулна. Сүлжээтэй холбоо тасарсан цэнэглэх цэгийг «холбогдоогүй» гэж тэмдэглэх бөгөөд холбогчийн төлөв нь тодорхойгүй байна. Мэдээлэл хуучирсан эсвэл дутуу байж болох ба та очиход цэнэглэх цэг завгүй эсвэл ажиллагаагүй байж магадгүй.',
    s4b:
      'Үйлчилгээг байгаа байдлаар нь үзүүлнэ. Засвар үйлчилгээний улмаас тасалдаж, боломжууд өөрчлөгдөх буюу зогсох магадлалтай.',

    s5: 'Үнэ, хэтэвч ба төлбөр',
    s5a:
      'Цэнэглэх цэг бүр операторынхоо тогтоосон киловатт-цагийн үнэтэй байдаг бөгөөд үүнийг үнэ тарифын хуудсанд тайлбарласан болно.',
    s5b:
      'Хэтэвч гэдэг нь таны нэр дээр байрлах, төгрөгөөр (MNT, ₮) тооцогдох урьдчилсан төлбөрийн үлдэгдэл юм. Үүнийг QPay-ээр банкны апп дотроосоо, эсвэл Голомт банкны аюулгүй төлбөрийн хуудсаар банкны карт болон SocialPay-ээр цэнэглэнэ; энэ сайт таны картын мэдээллийг хэзээ ч хүлээн авахгүй, хадгалахгүй. Дууссан цэнэглэлтийн төлбөрийг тэр үлдэгдлээс суутгах бөгөөд хөдөлгөөн бүрийг хэтэвчийн түүхэнд бүртгэнэ.',
    s5c:
      'Цэнэглэлтийн төлбөр боломжит үлдэгдлээс давбал дутуу дүнг хэтэвчинд бүртгэж, дараагийн цэнэглэлтээр төлүүлнэ. Хэтэвчний үлдэгдлийг бусдад шилжүүлэх боломжгүй бөгөөд хүү тооцохгүй. Буцаалтыг оператор шийдвэрлэнэ.',

    s6: 'Зөвшөөрөгдөх хэрэглээ',
    s6a:
      'Өөрийнх бус бүртгэл, системд нэвтрэх гэж оролдох, үйлчилгээг хуулбарлах эсвэл хэт ачаалах, хууль зөрчихөд ашиглахыг хориглоно. Сайтын интерфэйс рүү автоматаар хандахыг хязгаарладаг бөгөөд хаагдаж болно.',

    s7: 'Хариуцлага',
    s7a:
      '[Түр бичвэр — операторт хамаарах хуулийн дагуу боловсруулсан хариуцлагын хязгаарлалт, баталгаа, нөхөн төлбөрийн заалт энд орно. Энэ төсөлд байгаа зүйлийг хариуцлагын хязгаарлалт гэж үзэж болохгүй.]',

    s8: 'Хандалтыг зогсоох',
    s8a:
      'Та үйлчилгээг ашиглахаа хэдийд ч зогсоож болно. Энэхүү нөхцөлийг зөрчсөн эсвэл хүн, тоног төхөөрөмжид аюул учруулахаар ашиглаж буй бүртгэлийг оператор түдгэлзүүлж болно. Бүртгэлээ хаахаасаа өмнө хэтэвчинд үлдсэн үлдэгдлийн талаар операторт хандана уу.',

    s9: 'Нөхцөлийн өөрчлөлт',
    s9a:
      'Энэхүү нөхцөл өөрчлөгдөж болно. Энэ хуудсанд нийтлэгдсэн хувилбар хүчинтэй байна. Өөрчлөлт танд ноцтой нөлөөлөх тохиолдолд оператор хүчин төгөлдөр болохоос өмнө танд мэдэгдэх ёстой.',

    s10: 'Хамаарах хууль ба холбоо барих',
    s10a:
      '[Түр бичвэр — оператор хамаарах хууль, эрх бүхий шүүх, үйлчилгээг эрхлэгч хуулийн этгээд, түүний бүртгэлтэй хаяг болон эрх зүйн мэдэгдэл хүлээн авах хаягаа заах ёстой.]',
  },

  privacy: {
    metaTitle: 'Нууцлалын бодлого (төсөл)',
    metaDescription:
      'Энэ цэнэглэлтийн апп жолоочийн талаар яг юу хадгалдгийг жагсаасан нууцлалын бодлогын төсөл. Нээхээс өмнө операторын өөрийн бичвэрээр солигдоно.',
    draftTitle: 'Төсөл — хараахан албан ёсны мэдэгдэл бус',
    draftBody:
      'Энэ бол аппад бүрэн хуудсууд байлгах зорилгоор бичсэн түр бичвэр юм. Программ юу хадгалдгийг үнэн зөв тайлбарласан боловч үйлчилгээг олон нийтэд нээхээс өмнө операторын өөрийн, хуульчаар хянуулсан нууцлалын бодлогоор солих ёстой.',
    title: 'Нууцлалын бодлого',
    intro: '{brand} таны талаар юу, яагаад хадгалдаг, та юу хийж болох тухай.',
    storedTitle: 'Юу хадгалагддаг вэ',
    seeAlsoPrefix: 'Мөн',
    termsLink: 'үйлчилгээний нөхцөл',

    itemName: 'Нэр (заавал биш)',
    itemNameBody: 'Зөвхөн та бүртгэлийн хуудсандаа нэмсэн тохиолдолд. Интерфэйс дээр танд хандахад ашиглана.',
    itemEmail: 'И-мэйл хаяг (заавал биш)',
    itemEmailBody:
      'Зөвхөн та нэмсэн тохиолдолд. Цэнэглэлтийн баримт болон хаягийг баталгаажуулах холбоос илгээхэд ашиглана. Жижиг үсгээр хадгалагдана.',
    itemPhone: 'Утасны дугаар',
    itemPhoneBody:
      'Таны нэвтрэх нэр. Найдвартай тааруулах боломжтой байхаар олон улсын форматаар хадгалж, бүртгүүлэх, дугаараа баталгаажуулах эсвэл PIN кодоо сэргээхэд 6 оронтой код илгээхэд ашиглана.',
    itemPassword: 'PIN кодын хэш',
    itemPasswordBody:
      'Таны PIN кодыг хэзээ ч хадгалдаггүй. Зөвхөн bcrypt хэш болон таах оролдлогоос хамгаалж бүртгэлийг түгжихэд ашигладаг сүүлийн буруу оролдлогын тоог хадгална; хэшээс PIN кодыг сэргээх боломжгүй.',
    itemTags: 'Холбосон цэнэглэх картын дугаарууд',
    itemTagsBody:
      'Таны бүртгэлд холбосон RFID карт эсвэл оосорны дугаарууд. Эдгээр нь танд хамаарах цэнэглэлтийг олох, мөн цэнэглэлтийг таны хэтэвчтэй холбох үндэс болно.',
    itemState: 'Бүртгэлийн төлөв',
    itemStateBody:
      'И-мэйл, утас баталгаажсан эсэх, сонгосон хэл, бүртгэл идэвхтэй эсэх, хэзээ үүсгэсэн, хамгийн сүүлд хэзээ нэвтэрсэн зэрэг.',
    itemTokens: 'Баталгаажуулах ба сэргээх кодууд',
    itemTokensBody:
      'Сэргээх холбоос эсвэл нэг удаагийн код хүчинтэй байх хугацаанд бид түүний хэш, илгээсэн хаяг, дуусах хугацаа, хэдэн удаа оролдсоныг хадгална. Код өөрөө хадгалагдахгүй.',
    itemWallet: 'Хэтэвчний үлдэгдэл ба хөдөлгөөн',
    itemWalletBody:
      'Таны урьдчилсан төлбөрийн үлдэгдэл болон түүн дээрх хөдөлгөөн бүр — цэнэглэлт, төлбөр, буцаалт, тохируулга — дүн, хугацаа, юунд хамаарахын хамт. Үүнийг цэнэглэх сүлжээ хадгалдаг бөгөөд энэ аппын мэдээллийн санд байхгүй. Энэ системд карт, банкны мэдээллийг хаана ч хадгалдаггүй: цэнэглэлтийг бүхэлд нь таны банкны апп дотор зөвшөөрөх бөгөөд QPay бидэнд зөвхөн нэхэмжлэх төлөгдсөнийг мэдэгддэг.',
    itemSessions: 'Цэнэглэлтийн бүртгэл',
    itemSessionsBody:
      'Эхэлсэн, дууссан хугацаа, цэнэглэх цэг, холбогч, цэнэглэх карт, өгсөн эрчим хүч, төлбөр. Эдгээрийг энэ апп биш, цэнэглэх сүлжээ хадгалдаг: та түүхээ нээхэд холбосон картуудад тань хамаарахыг нь татаж авах бөгөөд энэ аппын мэдээллийн санд хуулж авдаггүй.',

    s1: 'Энэ мэдээллийг яагаад хадгалдаг вэ',
    s1a: 'Таныг нэвтрүүлэх, бүртгэлийг тань аюулгүй байлгах.',
    s1b: 'Бүртгүүлэх, сэргээх үйл явцад шаардлагатай и-мэйл, мессежийг илгээх.',
    s1c: 'Таны холбосон цэнэглэх картуудад бүртгэгдсэн цэнэглэлтийг харуулах.',
    s1d: 'Таны урьдчилсан төлбөрийн үлдэгдлийг хадгалж, дууссан цэнэглэлтийн төлбөрийг түүнээс тооцох.',
    s1e: 'Бүртгэлийг бөөнөөр халдлагад өртөхөөс сэргийлж нэвтрэх, сэргээх, цэнэглэх оролдлогыг хязгаарлах.',

    s2: 'Хаана хадгалагддаг вэ',
    s2a:
      'Жолоочийн бүртгэл нь операторын MongoDB мэдээллийн санд, операторын өөрийн ажилтнуудын бүртгэлээс тусдаа коллекцод байрлана. Хөгжүүлэлтийн үед апп хөгжүүлэгчийн компьютер дээрх JSON файлыг ашиглаж болох ба энэ нь продакшнд идэвхгүй байна.',
    s2b:
      'Цэнэглэлтийн бүртгэл болон хэтэвчний үлдэгдэл нь цэнэглэх сүлжээний өөрийн мэдээллийн санд байрлана. Энэ апп тэдгээрийг сервер хоорондын холболтоор уншдаг; таны хөтөч цэнэглэх сүлжээтэй шууд харьцдаггүй.',

    s3: 'Күүки',
    s3a:
      'Хоёр күүки ашиглана. Сешн күүкийг зөвхөн нэвтэрсний дараа тохируулна: энэ нь гарын үсэгтэй токен агуулах бөгөөд хуудасны скрипт уншиж чадахгүйгээр HttpOnly гэж тэмдэглэгдсэн, зөвхөн ижил сайтын шилжилтэд хязгаарлагдсан, продакшнд зөвхөн HTTPS-ээр илгээгдэнэ. Хоёр дахь күүки таны хэлний сонголтыг хадгалах бөгөөд зөвхөн хэлний код агуулна.',
    s3b:
      'Энэ сайтад сурталчилгаа, аналитикийн күүки байхгүй. Газрын зургийн хэсгүүдийг гуравдагч талын сервертэй ачаалдаг бөгөөд тэр нь таны IP хаягийг харна.',

    s4: 'Хэнтэй хуваалцдаг вэ',
    s4a:
      'Таны цэнэглэлт, үлдэгдлийг хайхын тулд цэнэглэх картын дугаарыг тань цэнэглэх сүлжээ рүү илгээнэ. Таны хүссэн мессежийг хүргэх зорилгоор л и-мэйл хаягийг тань операторын тохируулсан мэйл сервер рүү, утасны дугаарыг тань SMS гарц руу дамжуулна.',
    s4b:
      'Та хэтэвчээ цэнэглэхэд төлбөрийг үүсгэхийн тулд дүн болон нэхэмжлэхийн дугаарыг QPay руу илгээнэ. QPay нэхэмжлэхийн лавлагаа болгож таны бүртгэл дэх утасны дугаар эсвэл и-мэйлийг мөн хүлээн авч болно.',
    s4c:
      'Ямар ч мэдээллийг зардаггүй, сурталчилгааны зорилгоор хуваалцдаггүй. [Түр бичвэр — оператор нээхээсээ өмнө ашиглаж буй мэйл, SMS үйлчилгээ үзүүлэгч болон хостинг үйлчилгээ үзүүлэгчийг нэрлэх ёстой.]',

    s5: 'Хэр удаан хадгалагддаг вэ',
    s5a:
      'Бүртгэлийн мэдээллийг бүртгэл байх хугацаанд хадгална. SMS код 10 минутын дараа, и-мэйл баталгаажуулах холбоос 24 цагийн дараа хүчингүй болно; зөв код оруулсны дараах алхмыг 15 минутын дотор дуусгана. Хэтэвчний хөдөлгөөний бүртгэл нь санхүүгийн бичиг баримт тул операторын нягтлан бодох бүртгэлийн үүрэг шаардсан хугацаанд хадгалагдана. [Түр бичвэр — оператор хаагдсан бүртгэл болон цэнэглэлтийн бүртгэлийн хадгалах хугацаагаа заах ёстой.]',

    s6: 'Таны сонголт',
    s6a:
      'Та нэр, и-мэйл хаяг, хэлээ өөрчлөх, цэнэглэх карт нэмэх, хасахыг бүртгэлээсээ хийж болно. Шинэ утасны дугаарыг SMS кодоор баталгаажуулсны дараа солино. Карт хасахад түүний цэнэглэлт танд харагдахаа болих боловч сүлжээнд байгаа бүртгэл нь устахгүй.',
    s6b:
      'Бүртгэл хаах нь энэ аппад хараахан өөрөө хийх боломжгүй байна — операторт хандаж хаалгах, мөн хэтэвчинд үлдсэн үлдэгдлийн талаар асууна уу. [Түр бичвэр — оператор өөрийн харьяалагдах хууль зүйн орчинд үйлчлэх хандах, засах, устгах, гомдол гаргах эрх болон хэнд хандахыг тодорхойлох ёстой.]',
  },

};

const DICTIONARIES: Record<Locale, Dictionary> = { mn, en };

/**
 * Client-safe dictionary lookup. `@/lib/i18n` re-exports this alongside the
 * cookie-reading helpers, which are server-only.
 */
export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

/**
 * Replaces {placeholder} tokens: format(d.footer.rights, { year: 2026 }).
 *
 * Lives here rather than in ./index because this module imports nothing from
 * `next/headers` — components shared between the server and client trees can
 * import it without dragging server-only code into the browser bundle.
 */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
