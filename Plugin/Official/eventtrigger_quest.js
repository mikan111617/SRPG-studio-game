
/*--------------------------------------------------------------------------
  
  現在のマップの種類がクエストであるかを調べます。
  主にマップ共有イベントで使用します。
  
  使用方法:
  イベント条件の「スクリプト」に
  
  isCurrentMapQuest()
  
  のように記述します。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/06/10 公開
  
--------------------------------------------------------------------------*/

function isCurrentMapQuest()
{
	var session = root.getCurrentSession();
	
	if (session === null) {
		return false;
	}

	return session.getCurrentMapInfo().getMapType() === MapType.QUEST;
}
