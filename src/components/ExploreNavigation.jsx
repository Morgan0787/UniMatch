import { BookOpen, Calculator, ChevronDown, Compass, Globe2, GraduationCap, Landmark, MapPin } from 'lucide-react';
import { publicPaths } from 'virtual:seo-discovery-links';
import { siteNavigation } from '@/lib/siteNavigation';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const icons = { countries: Globe2, study: GraduationCap, guides: BookOpen, calculator: Calculator, universities: Landmark, poland: MapPin };

export function ExploreNavigation({ language, variant, onNavigate = undefined }) {
    const { explore, links, shortcuts } = siteNavigation(language, publicPaths);
    const items = variant === 'shortcuts' ? shortcuts : links;
    if (!items.length) return null;
    const anchors = items.map(({ key, href, label }) => {
        const Icon = icons[key];
        const anchor = <a key={key} href={href} onClick={onNavigate} className={variant === 'footer' ? 'product-footer-link' : 'explore-link'}>
            <Icon size={17} aria-hidden="true" />{label}
        </a>;
        return variant === 'dropdown' ? <DropdownMenuItem key={key} asChild>{anchor}</DropdownMenuItem> : anchor;
    });
    if (variant === 'dropdown') return (
        <DropdownMenu>
            <DropdownMenuTrigger className="explore-toggle">
                <Compass size={16} aria-hidden="true" />{explore}<ChevronDown size={14} aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" sideOffset={9} className="explore-dropdown">{anchors}</DropdownMenuContent>
        </DropdownMenu>
    );
    if (variant === 'footer') return <>{anchors}</>;
    return <div role="group" aria-label={explore} className={`explore-${variant}`}>{anchors}</div>;
}
