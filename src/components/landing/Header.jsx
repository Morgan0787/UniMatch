import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/lib/i18n';
import { catalogPath } from '@/lib/discoveryContent';
import { siteNavigation } from '@/lib/siteNavigation';
import { publicPaths } from 'virtual:seo-discovery-links';
import { getLandingLabels } from './labels';

export function Header({ language, setLanguage, menu, setMenu, onMatch }) {
  const { user, navigateToLogin } = useAuth();
  const { t } = useLanguage();
  const copy = getLandingLabels(language);
  const sections = siteNavigation(language, publicPaths);
  const [scrolled, setScrolled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const dialog = useRef(null);
  const toggle = useRef(null);
  const audio = useRef(null);
  const ru = language === 'ru';
  useEffect(() => {
    const handle = () => setScrolled(window.scrollY > 0);
    handle();
    window.addEventListener('scroll', handle, { passive: true });
    return () => window.removeEventListener('scroll', handle);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const element = dialog.current;
    const old = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element.close();
      document.body.style.overflow = old;
      toggle.current?.focus({ preventScroll: true });
    };
  }, [menu]);
  useEffect(() => {
    const stop = () => { if (document.hidden) { audio.current?.pause(); setPlaying(false); } };
    document.addEventListener('visibilitychange', stop);
    return () => { document.removeEventListener('visibilitychange', stop); audio.current?.pause(); };
  }, []);
  const toggleAudio = () => {
    if (!audio.current) { audio.current = new Audio('/reference/soundtrack.mp3'); audio.current.loop = true; audio.current.volume = 0.3; }
    if (playing) { audio.current.pause(); setPlaying(false); }
    else audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  const labels = [['/',t('nav.home')],[catalogPath(language),sections.search],['/Recommendations',t('nav.recommendations')],['/Profile',t('nav.myProfile')]];
  const languages = <div className="language-switch" aria-label={copy.language}>{['en','ru','uz'].map(locale => <button key={locale} onClick={() => setLanguage(locale)} aria-pressed={language === locale}>{locale.toUpperCase()}</button>)}</div>;
  return <>
    <header className={`site-header ${scrolled ? 'is-away' : ''}`} aria-hidden={scrolled}>
      <div className="header-brand"><Link to="/" className="wordmark" aria-label="UniMatch home">UNI<span>MATCH</span></Link><span className="header-divider" /><button className="sound-control" onClick={toggleAudio} aria-label={playing ? copy.mute : copy.sound} aria-pressed={playing}>{playing ? <Volume2 size={17} /> : <VolumeX size={17} />}</button></div>
      <nav className="landing-shortcuts" aria-label={sections.explore}>
        <Link to={catalogPath(language)}>{sections.search}</Link>
        {sections.shortcuts.map(link => <a key={link.key} className={`landing-to-${link.key}`} href={link.href}>{link.label}</a>)}
      </nav>
      <div className="header-right">{languages}<Link className="header-account" to={user ? '/Profile' : '/Login'}>{t(user ? 'nav.myProfile' : 'nav.signIn')}</Link><Link className="header-match" to="/AdmissionsSurvey"><span>{ru ? 'Найти свой вуз' : language === 'uz' ? 'Menga mos universitet' : 'Find my match'}</span><ArrowUpRight size={19} /></Link><span className="header-divider" /><button ref={toggle} className="menu-toggle" onClick={() => setMenu(true)} aria-label={copy.openMenu} aria-expanded={menu} aria-controls="navigation-dialog"><span /><span /></button></div>
    </header>
    {menu && <dialog ref={dialog} id="navigation-dialog" className="menu-dialog" aria-label={copy.navigation} onCancel={event => { event.preventDefault(); setMenu(false); }}>
      <div className="menu-panel"><div className="menu-top"><Link className="wordmark" to="/" onClick={() => setMenu(false)}>UNI<span>MATCH</span></Link><div className="menu-top-actions">{languages}<button className="menu-close" onClick={() => setMenu(false)} aria-label={copy.closeMenu}><X size={29} strokeWidth={1} /></button></div></div>
        <div className="menu-content">
          <div className="menu-intro"><span className="orange-label"><i />UNIMATCH</span><h2>{copy.menuTitle}</h2><p>{copy.menuIntro}</p></div>
          <nav className="menu-navigation" aria-label={copy.mainNav}>
            <span className="eyebrow">{copy.navigation.toUpperCase()}</span>
            {labels.map(([href,label]) => <Link to={href} key={href} onClick={() => setMenu(false)}>{label}</Link>)}
            <Link to="/AdmissionsSurvey" onClick={() => setMenu(false)}>{sections.match}</Link>
          </nav>
          <nav className="menu-explore" aria-label={sections.explore}>
            <span className="eyebrow">{sections.explore.toUpperCase()}</span>
            {sections.links.map(link => <a key={link.key} href={link.href} onClick={() => setMenu(false)}>{link.label}</a>)}
          </nav>
        </div>
        <div className="menu-bottom"><button className="text-link" onClick={() => { setMenu(false); if (user) onMatch(); else navigateToLogin('/Recommendations'); }}>{t(user ? 'nav.recommendations' : 'nav.signIn')}<ArrowUpRight size={18}/></button><a className="inline-flex items-center gap-1" href="https://t.me/qebzo" target="_blank" rel="noopener noreferrer"><span>Telegram</span><ArrowUpRight size={15} className="shrink-0" aria-hidden="true" /></a></div>
      </div>
    </dialog>}
  </>;
}
