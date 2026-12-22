"use client";

import { useId, useState } from "react";
import { FilterPills } from "@/components/ui/filter-pills";
import {
  ALL_CLUB_PHOTOS,
  clubLibraryTitle,
  clubPhotoThemeOptions,
  filterClubPhotos,
  type ClubPhotoFilter,
  type LibraryPhoto,
} from "@/features/media/club-library";
import { PhotoGallery } from "./photo-gallery";

/** Twelve fills whole rows at two, three and four columns. */
const PAGE_SIZE = 12;

/**
 * The club's own photographs, filtered by theme. Changing the theme starts the
 * grid again from its first page.
 */
export function ClubPhotoLibrary({ photos }: { photos: readonly LibraryPhoto[] }) {
  const baseId = useId();
  const [filter, setFilter] = useState<ClubPhotoFilter>(ALL_CLUB_PHOTOS);
  const options = clubPhotoThemeOptions(photos);
  const visible = filterClubPhotos(photos, filter);

  return (
    <div>
      <div className="border-y border-navy-950/10 py-6">
        <FilterPills
          legend="Filter photos by theme"
          name={`${baseId}-theme`}
          options={options}
          value={filter}
          onChange={setFilter}
        />
      </div>
      <div className="mt-10">
        <PhotoGallery
          key={filter}
          photos={visible}
          galleryTitle={clubLibraryTitle(filter)}
          layout="grid"
          pageSize={PAGE_SIZE}
        />
      </div>
    </div>
  );
}
