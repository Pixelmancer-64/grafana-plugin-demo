import React from 'react';
import { UsersTable } from "../components/Users/usersList";

import { PluginPage } from '@grafana/runtime';

function PageUsers(){

  return (
    <PluginPage>
      <UsersTable/>
    </PluginPage>
  );
};

/* 
Todos Refactor:
- Place Read/Write logic here instead of UsersTable
- Implement a search feature
- Implement Error handling and success feedback via Alerts (Grafana/Ui has some ready to use)
- 
*/

export default PageUsers;
