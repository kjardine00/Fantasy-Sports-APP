import ButtonDefault from "@/app/components/Default/ButtonDefault";
import { ClipboardList } from 'lucide-react';

const CreateALeagueCard = () => {
  return (
    <div className="card bg-base-100 w-96 shadow-sm">
      <figure className="bg-linear-to-br from-primary to-accent p-8">
        <ClipboardList className="w-24 h-24 text-white" />
      </figure>
      <div className="card-body">
        <h2 className="card-title">Create a League</h2>
        <p>
          You're the league manager here. Set up a league to play with your
          family and friends!
        </p>
        <div className="card-actions justify-end">
          <ButtonDefault href="/league/create">
            Create
          </ButtonDefault>
        </div>
      </div>
    </div>
  );
};

export default CreateALeagueCard;
