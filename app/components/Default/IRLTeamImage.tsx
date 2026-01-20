import Image from 'next/image'
import {
    getRealTeamIcon,
    getRealTeamJersey,
    getRealTeamLogo,
    getRealTeamText
} from '@/lib/constants/real-team-assets'

interface IRLTeamImageProps {
    teamName: string; 
    assetType: 'icon' | 'jersey' | 'logo' | 'text';
    width?: number;
    height?: number;
    alt?: string;
    className?: string;
    priority?: boolean;
    fill?: boolean;
    sizes?: string;
}

const IRLTeamImage = ({
    teamName,
    assetType,
    width,
    height,
    alt,
    className,
    priority = false,
    fill = false,
    sizes
}: IRLTeamImageProps) => {
    // Get the appropriate asset based on type
    const getAssetPath = () => {
        switch (assetType) {
            case 'icon':
                return getRealTeamIcon(teamName);
            case 'jersey':
                return getRealTeamJersey(teamName);
            case 'logo':
                return getRealTeamLogo(teamName);
            case 'text':
                return getRealTeamText(teamName);
            default:
                return null;
        }
    };

    const assetPath = getAssetPath();

    // If no asset found, return null or a placeholder
    if (!assetPath) {
        return null;
    }

    // Generate alt text if not provided
    const imageAlt = alt || `${teamName} ${assetType}`;

    // If fill is true, use fill mode (requires parent to have position: relative)
    if (fill) {
        return (
            <Image
                src={assetPath}
                alt={imageAlt}
                fill
                className={className}
                priority={priority}
                sizes={sizes || '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'}
            />
        );
    }

    // Otherwise use width/height mode
    return (
        <Image
            src={assetPath}
            alt={imageAlt}
            width={width || 100}
            height={height || 100}
            className={className}
            priority={priority}
        />
    );
}

export default IRLTeamImage