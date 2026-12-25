/* =========================================================
   علی رضائی — روان‌شناس کودک و نوجوان
   تعامل‌های سایت: منوی موبایل، انیمیشن ظاهر شدن، فرم رزرو نوبت
   بدون هیچ وابستگی خارجی و بدون ارسال داده به سرور
   ========================================================= */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  function toFa(value) {
    return String(value).replace(/\d/g, function (d) { return FA_DIGITS[Number(d)]; });
  }
  function toEn(value) {
    return String(value)
      .replace(/[۰-۹]/g, function (d) { return String(FA_DIGITS.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  }

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------------- هدر: سایه هنگام اسکرول ---------------- */
  var header = $('#siteHeader');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- اعتبارنامه‌ها: فهرست دوره‌ها در موبایل جمع‌وجور می‌شود ---------------- */
  var credGroups = $$('details.cred-group');
  if (credGroups.length && window.matchMedia && window.matchMedia('(max-width: 640px)').matches) {
    credGroups.forEach(function (d) { d.open = false; });
  }

  /* ---------------- منوی موبایل ---------------- */
  var navToggle = $('#navToggle');
  var mobileMenu = $('#mobileMenu');
  function setMenu(open) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
  }
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      setMenu(!mobileMenu.classList.contains('is-open'));
    });
    mobileMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', function (e) {
      if (mobileMenu.classList.contains('is-open') &&
          !e.target.closest('#mobileMenu') && !e.target.closest('#navToggle')) {
        setMenu(false);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMenu(false);
        navToggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960) setMenu(false);
    });
  }

  /* ---------------- انیمیشن ظاهر شدن بخش‌ها ---------------- */
  var revealEls = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- سال جاری در فوتر ---------------- */
  var yearEl = $('#year');
  if (yearEl) {
    try {
      var faYear = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric' }).format(new Date());
      faYear = faYear.replace(/[^0-9۰-۹]/g, '');
      if (faYear) yearEl.textContent = /[0-9]/.test(faYear) ? toFa(faYear) : faYear;
    } catch (err) { /* مقدار پیش‌فرض ۱۴۰۴ می‌ماند */ }
  }

  /* =========================================================
     فرم رزرو نوبت
     ========================================================= */
  var form = $('#bookingForm');
  if (!form) return;

  var formWrap = $('#bookingFormWrap');
  var result = $('#bookingResult');
  var errorsBox = $('#formErrors');
  var resultTitle = $('#resultTitle');
  var summaryGrid = $('#summaryGrid');
  var textPreview = $('#bookingTextPreview');
  var sendSms = $('#sendSms');
  var sendWa = $('#sendWa');
  var sendMail = $('#sendMail');
  var copyBtn = $('#copyBtn');
  var copyStatus = $('#copyStatus');
  var editBtn = $('#editBtn');
  var desc = $('#f-desc');
  var descCount = $('#descCount');
  var citySelect = $('#f-city');
  var cityHint = $('#cityHint');

  var PHONE_INTL_LINK = '+989050485181';

  var fields = {
    name: { el: $('#f-name'), err: $('#err-name') },
    phone: { el: $('#f-phone'), err: $('#err-phone') },
    ageOrTopic: { el: $('#f-age'), err: $('#err-age') },
    session: { err: $('#err-session'), radios: $$('input[name="session"]', form) },
    city: { el: citySelect, err: $('#err-city') }
  };

  var lastMessage = '';

  /* شمارنده توضیح کوتاه */
  function updateDescCount() {
    if (descCount) descCount.textContent = toFa(desc.value.length) + ' / ۵۰۰';
  }
  if (desc) {
    desc.addEventListener('input', updateDescCount);
    updateDescCount();
  }

  /* راهنمای شهر هنگام انتخاب جلسه حضوری برای شهرهای دیگر */
  function updateCityHint() {
    if (!cityHint) return;
    var city = citySelect ? citySelect.value : '';
    var session = form.querySelector('input[name="session"]:checked');
    var isOnline = !!(session && session.value.indexOf('آنلاین') === 0);
    if (city && city !== 'نهاوند' && city !== 'سایر شهرها (آنلاین)' && !isOnline) {
      cityHint.hidden = false;
      cityHint.classList.add('is-warn');
      cityHint.textContent = 'جلسات حضوری در نهاوند (مرکز مشاوره آرامش سفید) برگزار می‌شود. برای ساکنان ' + city +
        ' می‌توانید گزینه «آنلاین» را انتخاب کنید یا جلسه حضوری را با هماهنگی قبلی ادامه دهید.';
    } else {
      cityHint.hidden = true;
      cityHint.classList.remove('is-warn');
      cityHint.textContent = '';
    }
  }
  if (citySelect) citySelect.addEventListener('change', updateCityHint);
  fields.session.radios.forEach(function (radio) {
    radio.addEventListener('change', updateCityHint);
  });

  /* نمایش/پاک‌کردن خطاها */
  function setError(key, message) {
    var f = fields[key];
    if (!f || !f.err) return;
    f.err.textContent = message || '';
    var wrap = f.err.closest('.field');
    if (wrap) wrap.classList.toggle('has-error', !!message);
    var inputs = f.el ? [f.el] : (f.radios || []);
    inputs.forEach(function (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    });
  }

  function clearErrors() {
    Object.keys(fields).forEach(function (key) { setError(key, ''); });
    if (errorsBox) {
      errorsBox.classList.remove('is-visible');
      errorsBox.textContent = '';
    }
  }

  /* با شروع ویرایش، خطای همان فیلد و خلاصه خطاها برداشته شود */
  function handleEdit(e) {
    var wrap = e.target.closest ? e.target.closest('.field') : null;
    if (wrap && wrap.classList.contains('has-error')) {
      wrap.classList.remove('has-error');
      var err = wrap.querySelector('.field-error');
      if (err) err.textContent = '';
      $$('[aria-invalid]', wrap).forEach(function (el) { el.removeAttribute('aria-invalid'); });
    }
    if (errorsBox && errorsBox.classList.contains('is-visible')) {
      errorsBox.classList.remove('is-visible');
      errorsBox.textContent = '';
    }
  }
  form.addEventListener('input', handleEdit);
  form.addEventListener('change', handleEdit);

  /* اعتبارسنجی شماره موبایل ایران و برگرداندن شکل بین‌المللی (+989xxxxxxxxx) */
  function normalizeIranMobile(raw) {
    var s = toEn(raw).trim().replace(/[\s\-().\u200c\u200e\u200f]/g, '');
    if (!s) return '';
    if (s.charAt(0) === '+') s = '00' + s.slice(1);
    if (s.indexOf('0098') === 0) s = '0' + s.slice(4);
    else if (s.indexOf('98') === 0 && s.length === 12) s = '0' + s.slice(2);
    else if (s.charAt(0) === '9' && s.length === 10) s = '0' + s;
    if (!/^09\d{9}$/.test(s)) return '';
    return '+98' + s.slice(1);
  }

  /* اعتبارسنجی کامل فرم */
  function validate() {
    var errs = [];

    var name = fields.name.el.value.trim().replace(/\s+/g, ' ');
    if (!name) errs.push(['name', 'لطفاً نام والد یا مراجع را وارد کنید.']);
    else if (name.length < 2) errs.push(['name', 'نام باید حداقل ۲ حرف باشد.']);

    var phoneRaw = fields.phone.el.value.trim();
    var phoneIntl = normalizeIranMobile(phoneRaw);
    if (!phoneRaw) errs.push(['phone', 'لطفاً شماره تماس را وارد کنید.']);
    else if (!phoneIntl) errs.push(['phone', 'شماره تماس معتبر نیست؛ نمونه: ۰۹۱۲۳۴۵۶۷۸۹']);

    var ageOrTopic = fields.ageOrTopic.el.value.trim();
    if (!ageOrTopic) errs.push(['ageOrTopic', 'سن کودک یا موضوع جلسه را کوتاه بنویسید.']);

    var session = form.querySelector('input[name="session"]:checked');
    if (!session) errs.push(['session', 'نوع جلسه (حضوری یا آنلاین) را انتخاب کنید.']);

    var city = fields.city.el.value;
    if (!city) errs.push(['city', 'شهر یا منطقه خود را انتخاب کنید.']);

    var time = form.querySelector('input[name="time"]:checked');

    return {
      errs: errs,
      values: {
        name: name,
        phoneIntl: phoneIntl,
        phoneDisplay: phoneIntl ? toFa('0' + phoneIntl.slice(3)) : toFa(phoneRaw),
        ageOrTopic: ageOrTopic,
        session: session ? session.value : '',
        city: city,
        time: time ? time.value : 'فرقی ندارد',
        description: desc ? desc.value.trim() : ''
      }
    };
  }

  /* ساخت متن درخواست */
  function buildMessage(v) {
    var lines = [
      'درخواست نوبت مشاوره — علی رضائی (روان‌شناس کودک و نوجوان)',
      '',
      'نام والد / مراجع: ' + v.name,
      'شماره تماس: ' + v.phoneIntl,
      'سن کودک یا موضوع جلسه: ' + v.ageOrTopic,
      'نوع جلسه: ' + v.session,
      'شهر / منطقه: ' + v.city,
      'بازه زمانی ترجیحی: ' + v.time
    ];
    if (v.description) lines.push('توضیح کوتاه: ' + v.description);
    lines.push('', 'لطفاً زمان دقیق جلسه را با من هماهنگ کنید.');
    return lines.join('\n');
  }

  /* ساخت خلاصه درخواست در باکس نتیجه */
  function renderSummary(v) {
    summaryGrid.textContent = '';
    var rows = [
      ['نام والد / مراجع', v.name],
      ['شماره تماس', v.phoneDisplay],
      ['سن کودک / موضوع جلسه', v.ageOrTopic],
      ['نوع جلسه', v.session],
      ['شهر / منطقه', v.city],
      ['بازه زمانی ترجیحی', v.time]
    ];
    if (v.description) rows.push(['توضیح کوتاه', v.description, true]);

    rows.forEach(function (row) {
      var cell = document.createElement('div');
      if (row[2]) cell.className = 'wide';
      var dt = document.createElement('dt');
      dt.textContent = row[0];
      var dd = document.createElement('dd');
      dd.textContent = row[1];
      cell.appendChild(dt);
      cell.appendChild(dd);
      summaryGrid.appendChild(cell);
    });
  }

  function showResult(v) {
    var message = buildMessage(v);
    lastMessage = message;

    renderSummary(v);
    textPreview.textContent = message;

    sendSms.href = 'sms:' + PHONE_INTL_LINK + '?body=' + encodeURIComponent(message);
    sendWa.href = 'https://wa.me/989050485181?text=' + encodeURIComponent(message);
    sendMail.href = 'mailto:alirazaei9@gmail.com?subject=' +
      encodeURIComponent('درخواست نوبت مشاوره — ' + v.name) +
      '&body=' + encodeURIComponent(message);

    if (copyStatus) copyStatus.textContent = '';

    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    formWrap.hidden = true;
    result.hidden = false;

    if (resultTitle && resultTitle.focus) resultTitle.focus({ preventScroll: true });
    if (result.scrollIntoView) {
      result.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearErrors();
    var outcome = validate();

    if (outcome.errs.length) {
      outcome.errs.forEach(function (item) { setError(item[0], item[1]); });
      errorsBox.textContent = '';
      var strong = document.createElement('strong');
      strong.textContent = 'لطفاً موارد زیر را بررسی کنید:';
      errorsBox.appendChild(strong);
      var list = document.createElement('ul');
      outcome.errs.forEach(function (item) {
        var li = document.createElement('li');
        li.textContent = item[1];
        list.appendChild(li);
      });
      errorsBox.appendChild(list);
      errorsBox.classList.add('is-visible');

      var first = fields[outcome.errs[0][0]];
      var target = first.el || (first.radios && first.radios[0]);
      if (target && target.focus) target.focus();
      return;
    }

    showResult(outcome.values);
  });

  /* کپی متن درخواست */
  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (!lastMessage) return;
      copyToClipboard(lastMessage).then(function (ok) {
        if (copyStatus) {
          copyStatus.textContent = ok
            ? 'متن درخواست کپی شد. حالا می‌توانید آن را در دایرکت اینستاگرام یا تلگرام برای @Rezaeepsychologist بفرستید.'
            : 'کپی خودکار ممکن نشد؛ لطفاً متن را از بخش «مشاهده متن درخواست» انتخاب و کپی کنید.';
        }
      });
    });
  }

  /* ویرایش درخواست */
  if (editBtn) {
    editBtn.addEventListener('click', function () {
      result.hidden = true;
      formWrap.hidden = false;
      if (copyStatus) copyStatus.textContent = '';
      formWrap.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (fields.name.el && fields.name.el.focus) fields.name.el.focus({ preventScroll: true });
    });
  }
})();
