import {loadCollectionSelections} from "@/lib/server/collection-selections";
import {CollectionPicker} from "./collection-picker";
export async function CollectionRecommendations({initialSelection="men"}:{initialSelection?:"men"|"women"}){return <CollectionPicker key={initialSelection} initialSelection={initialSelection} data={await loadCollectionSelections()}/>;}
