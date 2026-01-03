
/*--------------------------------------------------------------------------
  
  自軍、敵軍、同盟軍いずれかの総数が一定以下であるかを調べます。
  
  使用方法:
  イベント条件の「スクリプト」に
  
  checkDeadUnitRatio(0, 2)
  
  のように記述します。
  最初の引数は0が自軍、1が敵軍、2が同盟軍になります。
  2番目の引数は除数になります。
  上記コードの場合は、自軍の総数が1/2以下であるかを調べる意味になります。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/06/10 公開
  
--------------------------------------------------------------------------*/

function checkDeadUnitRatio(type, n)
{
	var totalCount, aliveCount, q;
	
	if (type === UnitType.PLAYER) {
		totalCount = PlayerList.getSortieOnlyList().getCount();
		aliveCount = PlayerList.getSortieDefaultList().getCount();
	}
	else if (type === UnitType.ENEMY) {
		totalCount = EnemyList.getMainList().getCount();
		aliveCount = EnemyList.getAliveDefaultList().getCount();
	}
	else {
		totalCount = AllyList.getMainList().getCount();
		aliveCount = AllyList.getAliveDefaultList().getCount();
	}
	
	q = Math.floor(totalCount / n);
	
	return aliveCount <= q;
}
