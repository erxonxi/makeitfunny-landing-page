import Section from "@/components/ui/Section";
import MusicPlayer from "@/components/ui/MusicPlayer";
import { tracks } from "@/data/tracks";
import { sets } from "@/data/sets";

export const metadata = {
	title: "Música - Make It Funny",
	description: "Escucha los últimos sets y producciones de Make It Funny",
};

export default function MusicPage() {
	return (
		<div className="container">
			{tracks.length > 0 && (
				<Section title="Últimas Canciones">
					{tracks
						.reverse()
						.slice(0, 3)
						.map((track, index) => (
							<MusicPlayer
								key={index}
								showMoreLink={false}
								track={{
									title: track.title,
									link: track.links.soundcloud,
								}}
							/>
						))}
				</Section>
			)}

			<Section title="Últimos Sets">
				{sets
					.reverse()
					.slice(0, 3)
					.map((set, index) => (
						<MusicPlayer
							key={index}
							showMoreLink={false}
							track={{
								title: set.title,
								link: set.links.soundcloud,
							}}
						/>
					))}
			</Section>
		</div>
	);
}
