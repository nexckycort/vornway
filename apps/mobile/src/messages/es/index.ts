import bottomBar from './bottom-bar.json';
import common from './common.json';
import components from './components.json';
import converter from './converter.json';
import debts from './debts.json';
import expenseLineItems from './expense-line-items.json';
import finances from './finances.json';
import friendsExpenses from './friends-expenses.json';
import goals from './goals.json';
import groupsDetail from './groups-detail.json';
import groupsExpense from './groups-expense.json';
import groupsParticipants from './groups-participants.json';
import groupsSettings from './groups-settings.json';
import groups from './groups.json';
import home from './home.json';
import invite from './invite.json';
import login from './login.json';
import notifications from './notifications.json';
import profile from './profile.json';
import quickSplit from './quick-split.json';
import system from './system.json';

export const es = {
  common,
  components,
  system,
  bottomBar,
  login,
  home,
  finances,
  quickSplit,
  debts,
  friendsExpenses,
  expenseLineItems,
  groups: {
    ...groups,
    detail: groupsDetail,
    settings: groupsSettings,
    participants: groupsParticipants,
    expense: groupsExpense,
  },
  goals,
  notifications,
  profile,
  converter,
  invite,
};
