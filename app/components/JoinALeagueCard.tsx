import ButtonDefault from "@/app/components/Default/ButtonDefault";
import { Plus } from 'lucide-react';

const JoinALeagueCard = () => {
  return (
    <div className="card bg-base-100 w-96 shadow-sm">
      <figure className="bg-gradient-to-br from-secondary to-warning p-8">
        <Plus className="w-24 h-24 text-white" />
      </figure>
      <div className="card-body">
        <h2 className="card-title">Join a League</h2>
        <p>
          Have an invite link or league code? Join an existing league and compete with other managers!
        </p>
        <div className="card-actions justify-end">
          <ButtonDefault href="/league/join" variant="secondary">
            Join
          </ButtonDefault>
        </div>
      </div>
    </div>
  );
};

export default JoinALeagueCard;
