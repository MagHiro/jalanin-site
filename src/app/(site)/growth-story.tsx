import type { GrowthStoryBlock } from '../../../payload-types'
import { GrowthStoryMotion } from './growth-story-motion'
import './growth-story.css'

export function GrowthStorySection({ block }: { block: GrowthStoryBlock }) {
  return (
    <GrowthStoryMotion>
      <div className="growth-story-inner">
        <div className="growth-story-copy" data-story-reveal="copy">
          <h2>{block.heading}</h2>
          <p>{block.description}</p>
        </div>
        {block.photos.map(({ image, id }, index) => typeof image === 'object' && image?.url && (
          <div className={`growth-story-photo growth-story-photo-${index + 1}`} key={id ?? index} data-story-reveal="photo">
            <img src={image.url} alt={image.alt ?? ''} width={image.width ?? undefined} height={image.height ?? undefined} loading="lazy" decoding="async" />
          </div>
        ))}
      </div>
    </GrowthStoryMotion>
  )
}
