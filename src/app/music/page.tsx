import Section from "@/components/ui/Section";
import MusicPlayer from "@/components/ui/MusicPlayer";
import Divider from "@/components/layout/Divider";
import { SetsService } from "@/services/sets.service";
import { TracksService } from "@/services/tracks.service";

export const metadata = {
	title: "Música - Make It Funny",
	description: "Escucha los últimos sets y producciones de Make It Funny",
};

export default async function MusicPage() {
	const tracks = await TracksService.getTracks();
	const sets = await SetsService.getSets();

	return (
		<div className="container">
			{tracks.length === 0 && sets.length === 0 && (
				<Section title="No hay música disponible">
					<p>No hay música disponible</p>
				</Section>
			)}

			{tracks.length > 0 && (
				<Section title="Últimas Canciones">
					{tracks
						.reverse()
						.slice(0, 3)
						.map((track, index) => (
							<div key={`track-${index}`}>
								<MusicPlayer
									showMoreLink={false}
									track={{
										title: track.title,
										link: track.links.soundcloud,
									}}
								/>
								{index < tracks.length - 1 && <Divider />}
							</div>
						))}
				</Section>
			)}

			{sets.length > 0 && (
				<Section title="Últimos Sets">
					{sets
						.reverse()
						.slice(0, 3)
						.map((set, index) => (
							<div key={`set-${index}`}>
								<MusicPlayer
									showMoreLink={false}
									track={{
										title: set.title,
										link: set.links.soundcloud,
									}}
								/>
								{index < sets.length - 1 && <Divider />}
							</div>
						))}
				</Section>
			)}
		</div>
	);
}
